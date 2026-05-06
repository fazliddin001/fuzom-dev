type LogLevel = 'info' | 'warn' | 'error' | 'debug';

interface LogEntry {
  level: LogLevel;
  message: string;
  context?: Record<string, unknown>;
  timestamp: string;
}

export interface AILogEntry {
  type: 'ai_request' | 'ai_response' | 'ai_error' | 'ai_timeout' | 'ai_retry';
  provider: string;
  model?: string;
  language?: string;
  durationMs?: number;
  error?: string;
  timestamp: string;
  messageCount?: number;
}

export interface TranslationLogEntry {
  type: 'missing_key' | 'load_failure' | 'fallback_used';
  key?: string;
  language?: string;
  fallback?: string;
  timestamp: string;
}

const isDev = process.env.NODE_ENV === 'development';

// In-memory log store for admin dashboard (last 200 entries)
const MAX_MEMORY_LOGS = 200;

interface MemoryLog {
  id: string;
  level: LogLevel;
  category: 'ai' | 'translation' | 'data' | 'runtime' | 'general';
  message: string;
  context?: Record<string, unknown>;
  timestamp: string;
}

let memoryLogs: MemoryLog[] = [];
let aiFailureCount = 0;
let aiSuccessCount = 0;
let lastAISuccessTime: string | null = null;
let lastAIFailureTime: string | null = null;
let missingTranslationKeys = new Set<string>();
let translationFailureCount = 0;
let dataFetchFailureCount = 0;

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function addMemoryLog(log: Omit<MemoryLog, 'id'>) {
  memoryLogs = [{ ...log, id: generateId() }, ...memoryLogs].slice(0, MAX_MEMORY_LOGS);
}

function formatEntry(entry: LogEntry): string {
  return `[${entry.timestamp}] [${entry.level.toUpperCase()}] ${entry.message}`;
}

async function persistError(entry: LogEntry): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    const { createClient } = await import('@/lib/supabase/client');
    const supabase = createClient();
    await supabase.from('error_logs').insert({
      error_message: entry.message,
      error_stack: entry.context ? JSON.stringify(entry.context).slice(0, 2000) : '',
      component_stack: '',
      page: window.location.pathname,
      user_agent: navigator.userAgent.slice(0, 500),
    });
  } catch {
    // Logging must never throw
  }
}

export const logger = {
  info(message: string, context?: Record<string, unknown>): void {
    const entry: LogEntry = { level: 'info', message, context, timestamp: new Date().toISOString() };
    if (isDev) console.info(formatEntry(entry), context || '');
    addMemoryLog({ level: 'info', category: 'general', message, context, timestamp: entry.timestamp });
  },

  warn(message: string, context?: Record<string, unknown>): void {
    const entry: LogEntry = { level: 'warn', message, context, timestamp: new Date().toISOString() };
    if (isDev) console.warn(formatEntry(entry), context || '');
    addMemoryLog({ level: 'warn', category: 'general', message, context, timestamp: entry.timestamp });
  },

  error(message: string, context?: Record<string, unknown>): void {
    const entry: LogEntry = { level: 'error', message, context, timestamp: new Date().toISOString() };
    console.error(formatEntry(entry), context || '');
    addMemoryLog({ level: 'error', category: 'runtime', message, context, timestamp: entry.timestamp });
    persistError(entry);
  },

  debug(message: string, context?: Record<string, unknown>): void {
    if (!isDev) return;
    const entry: LogEntry = { level: 'debug', message, context, timestamp: new Date().toISOString() };
    console.debug(formatEntry(entry), context || '');
  },

  // ── AI-specific logging ──────────────────────────────────────────────────
  aiRequest(provider: string, model: string, language: string, messageCount: number): void {
    const ts = new Date().toISOString();
    const msg = `AI request: ${provider}/${model} [lang=${language}, msgs=${messageCount}]`;
    if (isDev) console.info(`[AI] ${msg}`);
    addMemoryLog({ level: 'info', category: 'ai', message: msg, context: { provider, model, language, messageCount }, timestamp: ts });
  },

  aiSuccess(provider: string, model: string, durationMs: number): void {
    const ts = new Date().toISOString();
    aiSuccessCount++;
    lastAISuccessTime = ts;
    const msg = `AI response OK: ${provider}/${model} in ${durationMs}ms`;
    if (isDev) console.info(`[AI] ${msg}`);
    addMemoryLog({ level: 'info', category: 'ai', message: msg, context: { provider, model, durationMs }, timestamp: ts });
  },

  aiError(provider: string, model: string, error: string, durationMs?: number): void {
    const ts = new Date().toISOString();
    aiFailureCount++;
    lastAIFailureTime = ts;
    const msg = `AI error: ${provider}/${model} — ${error}`;
    console.error(`[AI] ${msg}`);
    addMemoryLog({ level: 'error', category: 'ai', message: msg, context: { provider, model, error, durationMs }, timestamp: ts });
    persistError({ level: 'error', message: msg, context: { provider, model, error, durationMs }, timestamp: ts });
  },

  aiTimeout(provider: string, model: string, timeoutMs: number): void {
    const ts = new Date().toISOString();
    aiFailureCount++;
    lastAIFailureTime = ts;
    const msg = `AI timeout: ${provider}/${model} after ${timeoutMs}ms`;
    console.error(`[AI] ${msg}`);
    addMemoryLog({ level: 'error', category: 'ai', message: msg, context: { provider, model, timeoutMs }, timestamp: ts });
    persistError({ level: 'error', message: msg, context: { provider, model, timeoutMs }, timestamp: ts });
  },

  aiRetry(provider: string, attempt: number): void {
    const ts = new Date().toISOString();
    const msg = `AI retry: ${provider} attempt #${attempt}`;
    if (isDev) console.warn(`[AI] ${msg}`);
    addMemoryLog({ level: 'warn', category: 'ai', message: msg, context: { provider, attempt }, timestamp: ts });
  },

  // ── Translation logging ──────────────────────────────────────────────────
  missingTranslationKey(key: string, language: string, fallback?: string): void {
    missingTranslationKeys.add(key);
    const ts = new Date().toISOString();
    const msg = `Missing translation key: "${key}" [lang=${language}]${fallback ? ` → fallback: "${fallback}"` : ''}`;
    if (isDev) console.warn(`[i18n] ${msg}`);
    addMemoryLog({ level: 'warn', category: 'translation', message: msg, context: { key, language, fallback }, timestamp: ts });
  },

  translationLoadFailure(language: string, error: string): void {
    translationFailureCount++;
    const ts = new Date().toISOString();
    const msg = `Translation load failure: [lang=${language}] — ${error}`;
    console.error(`[i18n] ${msg}`);
    addMemoryLog({ level: 'error', category: 'translation', message: msg, context: { language, error }, timestamp: ts });
  },

  // ── Data fetch logging ───────────────────────────────────────────────────
  dataFetchError(source: string, table: string, error: string): void {
    dataFetchFailureCount++;
    const ts = new Date().toISOString();
    const msg = `Data fetch error: ${source}/${table} — ${error}`;
    console.error(`[DATA] ${msg}`);
    addMemoryLog({ level: 'error', category: 'data', message: msg, context: { source, table, error }, timestamp: ts });
    persistError({ level: 'error', message: msg, context: { source, table, error }, timestamp: ts });
  },

  // ── Stats for admin dashboard ────────────────────────────────────────────
  getStats() {
    return {
      aiFailureCount,
      aiSuccessCount,
      lastAISuccessTime,
      lastAIFailureTime,
      missingTranslationKeyCount: missingTranslationKeys.size,
      missingTranslationKeys: Array.from(missingTranslationKeys).slice(0, 50),
      translationFailureCount,
      dataFetchFailureCount,
      recentLogs: memoryLogs.slice(0, 50),
    };
  },

  getMemoryLogs(): MemoryLog[] {
    return memoryLogs;
  },

  clearStats() {
    aiFailureCount = 0;
    aiSuccessCount = 0;
    lastAISuccessTime = null;
    lastAIFailureTime = null;
    missingTranslationKeys.clear();
    translationFailureCount = 0;
    dataFetchFailureCount = 0;
    memoryLogs = [];
  },
};
