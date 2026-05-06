'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { logger } from '@/lib/logger';
import toast from 'react-hot-toast';

interface Project {
  id: string; title: string; description: string; technologies: string[];
  status: string; featured: boolean; sort_order: number;
}
interface Milestone {
  id: string; date_label: string; title: string; subtitle: string;
  description: string; tags: string[]; icon: string; color: string; sort_order: number;
}
interface Experiment {
  id: string; title: string; description: string; category: string;
  tags: string[]; status: string; sort_order: number;
}
interface Analytics { page: string; count: number; }
interface BackupRecord {
  id: string; backup_type: string; table_name: string; row_count: number; created_at: string;
}

type Tab = 'overview' | 'projects' | 'journey' | 'experiments' | 'content' | 'languages' | 'ai-control' | 'backups' | 'errors' | 'deployment' | 'monitoring' | 'health' | 'diagnostic';

const LANG_CODES = ['en', 'uz', 'ru', 'tr', 'ar', 'es', 'de', 'fr', 'zh', 'ja'] as const;
const LANG_LABELS: Record<string, string> = {
  en: '🇺🇸 English', uz: '🇺🇿 Uzbek', ru: '🇷🇺 Russian',
  tr: '🇹🇷 Turkish', ar: '🇸🇦 Arabic', es: '🇪🇸 Spanish',
  de: '🇩🇪 German', fr: '🇫🇷 French', zh: '🇨🇳 Chinese', ja: '🇯🇵 Japanese',
};

export default function AdminDashboard() {
  const { user, loading, signOut } = useAuth();
  const router = useRouter();
  const supabase = createClient();

  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [projects, setProjects] = useState<Project[]>([]);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [analytics, setAnalytics] = useState<Analytics[]>([]);
  const [backups, setBackups] = useState<BackupRecord[]>([]);
  const [errorLogs, setErrorLogs] = useState<any[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [backupLoading, setBackupLoading] = useState(false);

  // ── Overview system status ──
  const [overviewStatus, setOverviewStatus] = useState<{
    aiStatus: 'healthy' | 'degraded' | 'down' | 'checking';
    openAiConnected: boolean;
    translationStatus: 'healthy' | 'degraded' | 'checking';
    missingKeyCount: number;
    dbStatus: 'healthy' | 'error' | 'checking';
    errorCount: number;
    lastChecked: string | null;
  }>({
    aiStatus: 'checking',
    openAiConnected: false,
    translationStatus: 'checking',
    missingKeyCount: 0,
    dbStatus: 'checking',
    errorCount: 0,
    lastChecked: null,
  });
  const [overviewStatusLoading, setOverviewStatusLoading] = useState(false);

  // ── AI Control state ──
  const [aiEnabled, setAiEnabled] = useState(true);
  const [aiProvider, setAiProvider] = useState<'OPEN_AI' | 'ANTHROPIC' | 'GEMINI' | 'PERPLEXITY'>('OPEN_AI');
  const [aiSystemPrompt, setAiSystemPrompt] = useState('');
  const [aiLanguageBehavior, setAiLanguageBehavior] = useState<'follow_site' | 'always_english'>('follow_site');
  const [aiInternalOnly, setAiInternalOnly] = useState(false);
  const [aiProviderStatus, setAiProviderStatus] = useState<Record<string, 'connected' | 'missing' | 'checking'>>({
    OPEN_AI: 'checking', ANTHROPIC: 'checking', GEMINI: 'checking', PERPLEXITY: 'checking',
  });
  const [aiControlLogs, setAiControlLogs] = useState<any[]>([]);
  const [aiStats, setAiStats] = useState({ successCount: 0, failureCount: 0, lastSuccess: null as string | null, lastFailure: null as string | null });
  const [aiSettingsLoading, setAiSettingsLoading] = useState(false);

  // ── Diagnostic state ──
  const [diagnosticData, setDiagnosticData] = useState<{
    aiStatus: 'healthy' | 'degraded' | 'down' | 'unknown';
    aiSuccessCount: number;
    aiFailureCount: number;
    lastAISuccess: string | null;
    lastAIFailure: string | null;
    translationStatus: 'healthy' | 'degraded' | 'unknown';
    missingKeyCount: number;
    missingKeys: string[];
    translationFailureCount: number;
    dataFetchFailureCount: number;
    recentLogs: any[];
    activeLanguage: string;
    providerStates: Record<string, 'connected' | 'missing'>;
    contentHealth: { section: string; status: 'ok' | 'warn' | 'error'; detail: string }[];
  } | null>(null);
  const [diagnosticLoading, setDiagnosticLoading] = useState(false);

  // ── Monitoring state ──
  const [monitoringData, setMonitoringData] = useState<{
    uptime: number;
    uptimeHistory: { time: string; status: 'up' | 'down' }[];
    apiResponseTimes: { endpoint: string; ms: number; status: 'ok' | 'slow' | 'error' }[];
    errorRate: number;
    errorRateHistory: { time: string; count: number }[];
    supabaseHealth: { service: string; status: 'healthy' | 'degraded' | 'down'; latencyMs: number }[];
    lastChecked: string;
    totalRequests: number;
    successfulRequests: number;
  } | null>(null);
  const [monitoringLoading, setMonitoringLoading] = useState(false);
  const [monitoringInterval, setMonitoringIntervalRef] = useState<ReturnType<typeof setInterval> | null>(null);

  // ── Health Check state ──
  const [healthData, setHealthData] = useState<{
    tests: {
      id: string; category: 'route' | 'api' | 'supabase'; name: string; url: string;
      status: 'pass' | 'fail' | 'warn' | 'pending' | 'running';
      responseMs: number | null; statusCode: number | null; message: string;
    }[];
    summary: { total: number; passed: number; failed: number; warned: number };
    lastRun: string | null; runDurationMs: number | null;
  }>({ tests: [], summary: { total: 0, passed: 0, failed: 0, warned: 0 }, lastRun: null, runDurationMs: null });
  const [healthRunning, setHealthRunning] = useState(false);
  const [healthAutoRun, setHealthAutoRun] = useState(false);
  const [healthIntervalRef, setHealthIntervalRef] = useState<ReturnType<typeof setInterval> | null>(null);

  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [projectForm, setProjectForm] = useState({ title: '', description: '', technologies: '', status: 'active', featured: false });
  const [editingMilestone, setEditingMilestone] = useState<Milestone | null>(null);
  const [milestoneForm, setMilestoneForm] = useState({ date_label: '', title: '', subtitle: '', description: '', tags: '', icon: '🌱', color: '#00D4FF' });
  const [editingExperiment, setEditingExperiment] = useState<Experiment | null>(null);
  const [experimentForm, setExperimentForm] = useState({ title: '', description: '', category: 'canvas', tags: '', status: 'live' });
  const [showForm, setShowForm] = useState(false);
  const [activeLang, setActiveLang] = useState<string>('en');
  const [langTranslations, setLangTranslations] = useState<Record<string, string>>({});
  const [langLoading, setLangLoading] = useState(false);
  const [aiSettings, setAiSettings] = useState({
    guidedTourEnabled: true, interviewModeEnabled: true, smartSuggestionsEnabled: true,
    curatedQA: [] as Array<{ question: string; answer: string }>,
  });
  const [newQA, setNewQA] = useState({ question: '', answer: '' });

  useEffect(() => {
    if (!loading && !user) router.replace('/admin/login');
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      loadData();
      loadOverviewStatus();
    }
  }, [user]);

  const loadData = async () => {
    setDataLoading(true);
    try {
      const [pRes, mRes, eRes, aRes] = await Promise.all([
        supabase.from('projects').select('*').order('sort_order'),
        supabase.from('journey_milestones').select('*').order('sort_order'),
        supabase.from('experiments').select('*').order('sort_order'),
        supabase.from('visitor_analytics').select('page').limit(1000),
      ]);
      if (pRes.data) setProjects(pRes.data);
      if (mRes.data) setMilestones(mRes.data);
      if (eRes.data) setExperiments(eRes.data);
      if (aRes.data) {
        const counts: Record<string, number> = {};
        aRes.data.forEach((row: any) => { counts[row.page] = (counts[row.page] || 0) + 1; });
        setAnalytics(Object.entries(counts).map(([page, count]) => ({ page, count })).sort((a, b) => b.count - a.count));
      }
    } catch { toast.error('Failed to load data'); }
    finally { setDataLoading(false); }
  };

  // ── Overview: quick system status check ──
  const loadOverviewStatus = async () => {
    setOverviewStatusLoading(true);
    try {
      // Check OpenAI connectivity
      let openAiConnected = false;
      try {
        const res = await fetch('/api/ai/chat-completion', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ provider: 'OPEN_AI', model: 'gpt-4.1-mini', messages: [{ role: 'user', content: 'ping' }] }),
          signal: AbortSignal.timeout(6000),
        });
        const data = await res.json();
        openAiConnected = !(data.error && (data.error.includes('not configured') || data.error.includes('API key')));
      } catch { openAiConnected = false; }

      // Check translation health (English baseline)
      let translationStatus: 'healthy' | 'degraded' | 'checking' = 'healthy';
      let missingKeyCount = 0;
      try {
        const enRes = await fetch('/locales/en.json');
        if (enRes.ok) {
          const enData = await enRes.json();
          const enKeyCount = Object.keys(enData).length;
          // Check a few other locales
          const checks = await Promise.all(['uz', 'ru', 'fr'].map(async (lang) => {
            try {
              const r = await fetch(`/locales/${lang}.json`);
              if (!r.ok) return 0;
              const d = await r.json();
              return Object.keys(d).length;
            } catch { return 0; }
          }));
          const degraded = checks.filter(c => c < enKeyCount * 0.85).length;
          translationStatus = degraded > 1 ? 'degraded' : 'healthy';
          const stats = logger.getStats();
          missingKeyCount = stats.missingTranslationKeyCount;
        }
      } catch { translationStatus = 'degraded'; }

      // Check DB health
      let dbStatus: 'healthy' | 'error' | 'checking' = 'healthy';
      let errorCount = 0;
      try {
        const { error: dbErr } = await supabase.from('projects').select('id').limit(1);
        if (dbErr) dbStatus = 'error';
        const { count } = await supabase.from('error_logs').select('*', { count: 'exact', head: true }).eq('resolved', false);
        errorCount = count || 0;
      } catch { dbStatus = 'error'; }

      const stats = logger.getStats();
      const aiStatus = openAiConnected
        ? (stats.aiFailureCount > 5 ? 'degraded' : 'healthy')
        : 'down';

      setOverviewStatus({
        aiStatus,
        openAiConnected,
        translationStatus,
        missingKeyCount,
        dbStatus,
        errorCount,
        lastChecked: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      });
    } catch { /* ignore */ }
    finally { setOverviewStatusLoading(false); }
  };

  const loadBackups = async () => {
    try {
      const { data } = await supabase.from('data_backups').select('id, backup_type, table_name, row_count, created_at').order('created_at', { ascending: false }).limit(50);
      if (data) setBackups(data);
    } catch { toast.error('Failed to load backups'); }
  };

  const loadErrorLogs = async () => {
    try {
      const { data } = await supabase.from('error_logs').select('*').order('created_at', { ascending: false }).limit(50);
      if (data) setErrorLogs(data);
    } catch { toast.error('Failed to load error logs'); }
  };

  const loadLangTranslations = async (lang: string) => {
    setLangLoading(true);
    try {
      const res = await fetch(`/locales/${lang}.json`);
      if (res.ok) { const data = await res.json(); setLangTranslations(data); }
    } catch { toast.error('Failed to load translations'); }
    finally { setLangLoading(false); }
  };

  // ── AI Control: check provider status ──
  const checkProviderStatus = async () => {
    const providers = ['OPEN_AI', 'ANTHROPIC', 'GEMINI', 'PERPLEXITY'];
    setAiProviderStatus(Object.fromEntries(providers.map(p => [p, 'checking' as const])));
    const results: Record<string, 'connected' | 'missing'> = {};
    await Promise.all(providers.map(async (provider) => {
      try {
        const res = await fetch('/api/ai/chat-completion', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ provider, model: provider === 'OPEN_AI' ? 'gpt-4.1-mini' : provider === 'PERPLEXITY' ? 'perplexity/sonar-pro' : provider === 'GEMINI' ? 'gemini-2.0-flash' : 'claude-3-5-haiku-20241022', messages: [{ role: 'user', content: 'ping' }], language: 'en' }),
          signal: AbortSignal.timeout(8000),
        });
        const data = await res.json();
        if (data.error && (data.error.includes('not configured') || data.error.includes('API key'))) {
          results[provider] = 'missing';
        } else {
          results[provider] = 'connected';
        }
      } catch {
        results[provider] = 'missing';
      }
    }));
    setAiProviderStatus(results);
  };

  const loadAIControlLogs = async () => {
    try {
      const { data } = await supabase.from('error_logs').select('*').ilike('error_message', '%AI%').order('created_at', { ascending: false }).limit(30);
      if (data) setAiControlLogs(data);
    } catch { /* ignore */ }
    const stats = logger.getStats();
    setAiStats({
      successCount: stats.aiSuccessCount,
      failureCount: stats.aiFailureCount,
      lastSuccess: stats.lastAISuccessTime,
      lastFailure: stats.lastAIFailureTime,
    });
  };

  // ── Diagnostic Dashboard ──
  const runDiagnostic = async () => {
    setDiagnosticLoading(true);
    try {
      const stats = logger.getStats();
      const savedLang = typeof window !== 'undefined' ? localStorage.getItem('lang') || 'en' : 'en';

      const providerStates: Record<string, 'connected' | 'missing'> = {};
      await Promise.all(['OPEN_AI', 'ANTHROPIC', 'GEMINI', 'PERPLEXITY'].map(async (provider) => {
        try {
          const res = await fetch('/api/ai/chat-completion', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ provider, model: 'gpt-4.1-mini', messages: [{ role: 'user', content: 'ping' }] }),
            signal: AbortSignal.timeout(5000),
          });
          const data = await res.json();
          providerStates[provider] = (data.error && data.error.includes('not configured')) ? 'missing' : 'connected';
        } catch { providerStates[provider] = 'missing'; }
      }));

      const localeChecks = await Promise.all(LANG_CODES.map(async (lang) => {
        try {
          const res = await fetch(`/locales/${lang}.json`);
          if (!res.ok) return { lang, keyCount: 0, ok: false };
          const data = await res.json();
          return { lang, keyCount: Object.keys(data).length, ok: true };
        } catch { return { lang, keyCount: 0, ok: false }; }
      }));
      const enKeys = localeChecks.find(l => l.lang === 'en')?.keyCount || 0;
      const translationIssues = localeChecks.filter(l => !l.ok || l.keyCount < enKeys * 0.9);

      const contentChecks = await Promise.all([
        { name: 'Projects', table: 'projects' },
        { name: 'Journey Milestones', table: 'journey_milestones' },
        { name: 'Experiments', table: 'experiments' },
      ].map(async (item) => {
        try {
          const { count, error } = await supabase.from(item.table).select('*', { count: 'exact', head: true });
          if (error) return { section: item.name, status: 'error' as const, detail: error.message };
          if ((count || 0) === 0) return { section: item.name, status: 'warn' as const, detail: 'No records found' };
          return { section: item.name, status: 'ok' as const, detail: `${count} records` };
        } catch (e: any) {
          return { section: item.name, status: 'error' as const, detail: e?.message || 'Query failed' };
        }
      }));

      const aiStatus = providerStates['OPEN_AI'] === 'connected'
        ? (stats.aiFailureCount > 5 ? 'degraded' : 'healthy')
        : (Object.values(providerStates).some(s => s === 'connected') ? 'degraded' : 'down');

      setDiagnosticData({
        aiStatus,
        aiSuccessCount: stats.aiSuccessCount,
        aiFailureCount: stats.aiFailureCount,
        lastAISuccess: stats.lastAISuccessTime,
        lastAIFailure: stats.lastAIFailureTime,
        translationStatus: translationIssues.length === 0 ? 'healthy' : translationIssues.length < 3 ? 'degraded' : 'unknown',
        missingKeyCount: stats.missingTranslationKeyCount,
        missingKeys: stats.missingTranslationKeys,
        translationFailureCount: stats.translationFailureCount,
        dataFetchFailureCount: stats.dataFetchFailureCount,
        recentLogs: stats.recentLogs,
        activeLanguage: savedLang,
        providerStates,
        contentHealth: contentChecks,
      });
    } catch (e: any) {
      toast.error('Diagnostic failed: ' + e?.message);
    } finally {
      setDiagnosticLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'languages') loadLangTranslations(activeLang);
    if (activeTab === 'backups') loadBackups();
    if (activeTab === 'errors') loadErrorLogs();
    if (activeTab === 'ai-control') { checkProviderStatus(); loadAIControlLogs(); }
    if (activeTab === 'diagnostic') runDiagnostic();
    if (activeTab === 'monitoring') {
      runMonitoringCheck();
      const interval = setInterval(runMonitoringCheck, 30000);
      setMonitoringIntervalRef(interval);
      return () => clearInterval(interval);
    } else {
      if (monitoringInterval) { clearInterval(monitoringInterval); setMonitoringIntervalRef(null); }
    }
    if (activeTab === 'health') { runHealthChecks(); }
    else {
      if (healthIntervalRef) { clearInterval(healthIntervalRef); setHealthIntervalRef(null); setHealthAutoRun(false); }
    }
  }, [activeTab, activeLang]);

  const handleSignOut = async () => { await signOut(); router.push('/admin/login'); };

  const createBackup = async (tableName: string) => {
    setBackupLoading(true);
    try {
      const { error } = await supabase.rpc('create_backup_snapshot', { p_table_name: tableName, p_created_by: user?.id || null });
      if (error) throw error;
      toast.success(`Backup created for ${tableName}`);
      loadBackups();
    } catch (err: any) { toast.error(err?.message || 'Backup failed'); }
    finally { setBackupLoading(false); }
  };

  const markErrorResolved = async (id: string) => {
    const { error } = await supabase.from('error_logs').update({ resolved: true }).eq('id', id);
    if (error) { toast.error('Failed to update'); return; }
    toast.success('Marked as resolved');
    loadErrorLogs();
  };

  const runMonitoringCheck = async () => {
    setMonitoringLoading(true);
    const now = new Date();
    const timeLabel = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    try {
      const supabaseChecks = await Promise.all([
        (async () => { const t0 = performance.now(); try { await supabase.from('projects').select('id').limit(1); return { service: 'Database (projects)', status: 'healthy' as const, latencyMs: Math.round(performance.now() - t0) }; } catch { return { service: 'Database (projects)', status: 'down' as const, latencyMs: -1 }; } })(),
        (async () => { const t0 = performance.now(); try { await supabase.from('visitor_analytics').select('id').limit(1); const ms = Math.round(performance.now() - t0); return { service: 'Analytics Table', status: ms > 2000 ? 'degraded' as const : 'healthy' as const, latencyMs: ms }; } catch { return { service: 'Analytics Table', status: 'down' as const, latencyMs: -1 }; } })(),
        (async () => { const t0 = performance.now(); try { await supabase.from('error_logs').select('id').limit(1); const ms = Math.round(performance.now() - t0); return { service: 'Error Logs Table', status: ms > 2000 ? 'degraded' as const : 'healthy' as const, latencyMs: ms }; } catch { return { service: 'Error Logs Table', status: 'down' as const, latencyMs: -1 }; } })(),
        (async () => { const t0 = performance.now(); try { const { data: { session } } = await supabase.auth.getSession(); const ms = Math.round(performance.now() - t0); return { service: 'Auth Service', status: ms > 3000 ? 'degraded' as const : 'healthy' as const, latencyMs: ms }; } catch { return { service: 'Auth Service', status: 'down' as const, latencyMs: -1 }; } })(),
      ]);
      const apiChecks = await Promise.all([
        (async () => { const t0 = performance.now(); try { const res = await fetch('/api/ai/chat-completion', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: [{ role: 'user', content: 'ping' }], language: 'en' }), signal: AbortSignal.timeout(5000) }); const ms = Math.round(performance.now() - t0); return { endpoint: '/api/ai/chat-completion', ms, status: res.ok ? (ms > 3000 ? 'slow' as const : 'ok' as const) : 'error' as const }; } catch { return { endpoint: '/api/ai/chat-completion', ms: -1, status: 'error' as const }; } })(),
        (async () => { const t0 = performance.now(); try { const res = await fetch('/homepage', { signal: AbortSignal.timeout(5000) }); const ms = Math.round(performance.now() - t0); return { endpoint: '/homepage (SSR)', ms, status: res.ok ? (ms > 2000 ? 'slow' as const : 'ok' as const) : 'error' as const }; } catch { return { endpoint: '/homepage (SSR)', ms: -1, status: 'error' as const }; } })(),
        (async () => { const t0 = performance.now(); try { const res = await fetch('/sitemap.xml', { signal: AbortSignal.timeout(5000) }); const ms = Math.round(performance.now() - t0); return { endpoint: '/sitemap.xml', ms, status: res.ok ? (ms > 1000 ? 'slow' as const : 'ok' as const) : 'error' as const }; } catch { return { endpoint: '/sitemap.xml', ms: -1, status: 'error' as const }; } })(),
      ]);
      let recentErrorCount = 0, totalReqs = 0;
      try {
        const { count: errCount } = await supabase.from('error_logs').select('*', { count: 'exact', head: true }).eq('resolved', false);
        recentErrorCount = errCount || 0;
        const { count: evtCount } = await supabase.from('platform_events').select('*', { count: 'exact', head: true });
        totalReqs = evtCount || 0;
      } catch { /* ignore */ }
      const allServicesUp = supabaseChecks.every(s => s.status !== 'down') && apiChecks.every(a => a.status !== 'error');
      const uptimePct = allServicesUp ? 99.9 : supabaseChecks.filter(s => s.status === 'healthy').length / supabaseChecks.length * 100;
      const errorRate = totalReqs > 0 ? Math.round((recentErrorCount / Math.max(totalReqs, 1)) * 100 * 10) / 10 : 0;
      setMonitoringData(prev => {
        const prevHistory = prev?.uptimeHistory || [];
        const prevErrHistory = prev?.errorRateHistory || [];
        return {
          uptime: Math.round(uptimePct * 10) / 10,
          uptimeHistory: [...prevHistory.slice(-11), { time: timeLabel, status: allServicesUp ? 'up' : 'down' }],
          apiResponseTimes: apiChecks,
          errorRate,
          errorRateHistory: [...prevErrHistory.slice(-11), { time: timeLabel, count: recentErrorCount }],
          supabaseHealth: supabaseChecks,
          lastChecked: timeLabel,
          totalRequests: totalReqs,
          successfulRequests: Math.max(0, totalReqs - recentErrorCount),
        };
      });
    } catch { toast.error('Monitoring check failed'); }
    finally { setMonitoringLoading(false); }
  };

  const runHealthChecks = async () => {
    if (healthRunning) return;
    setHealthRunning(true);
    const startTime = performance.now();
    const ROUTE_TESTS = [
      { id: 'route-homepage', category: 'route' as const, name: 'Homepage', url: '/homepage' },
      { id: 'route-about', category: 'route' as const, name: 'About', url: '/about' },
      { id: 'route-journey', category: 'route' as const, name: 'Developer Journey', url: '/developer-journey' },
      { id: 'route-projects', category: 'route' as const, name: 'Projects', url: '/projects' },
      { id: 'route-experiments', category: 'route' as const, name: 'Experiments', url: '/experiments' },
      { id: 'route-mistakes', category: 'route' as const, name: 'Mistakes & Lessons', url: '/mistakes-lessons' },
      { id: 'route-future', category: 'route' as const, name: 'Future Vision', url: '/future-vision' },
      { id: 'route-contact', category: 'route' as const, name: 'Contact', url: '/contact' },
    ];
    const API_TESTS = [
      { id: 'api-ai', category: 'api' as const, name: 'AI Chat Completion', url: '/api/ai/chat-completion', method: 'POST', body: JSON.stringify({ messages: [{ role: 'user', content: 'ping' }], language: 'en' }) },
      { id: 'api-sitemap', category: 'api' as const, name: 'Sitemap XML', url: '/sitemap.xml', method: 'GET', body: undefined },
      { id: 'api-robots', category: 'api' as const, name: 'Robots.txt', url: '/robots.txt', method: 'GET', body: undefined },
    ];
    const SUPABASE_TESTS = [
      { id: 'sb-projects', category: 'supabase' as const, name: 'DB: projects table', table: 'projects' },
      { id: 'sb-milestones', category: 'supabase' as const, name: 'DB: journey_milestones table', table: 'journey_milestones' },
      { id: 'sb-experiments', category: 'supabase' as const, name: 'DB: experiments table', table: 'experiments' },
      { id: 'sb-analytics', category: 'supabase' as const, name: 'DB: visitor_analytics table', table: 'visitor_analytics' },
      { id: 'sb-errors', category: 'supabase' as const, name: 'DB: error_logs table', table: 'error_logs' },
      { id: 'sb-auth', category: 'supabase' as const, name: 'Auth: session check', table: '__auth__' },
    ];
    const allTests = [
      ...ROUTE_TESTS.map(t => ({ ...t, status: 'running' as const, responseMs: null, statusCode: null, message: 'Running...' })),
      ...API_TESTS.map(t => ({ ...t, status: 'running' as const, responseMs: null, statusCode: null, message: 'Running...' })),
      ...SUPABASE_TESTS.map(t => ({ ...t, url: `supabase://${t.table}`, status: 'running' as const, responseMs: null, statusCode: null, message: 'Running...' })),
    ];
    setHealthData(prev => ({ ...prev, tests: allTests, summary: { total: allTests.length, passed: 0, failed: 0, warned: 0 }, lastRun: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }), runDurationMs: null }));
    const routeResults = await Promise.all(ROUTE_TESTS.map(async (test) => {
      const t0 = performance.now();
      try {
        const res = await fetch(test.url, { signal: AbortSignal.timeout(8000) });
        const ms = Math.round(performance.now() - t0);
        const status = res.ok ? (ms > 3000 ? 'warn' as const : 'pass' as const) : 'fail' as const;
        return { ...test, status, responseMs: ms, statusCode: res.status, message: res.ok ? ms > 3000 ? `Slow response (${ms}ms)` : `OK — ${ms}ms` : `HTTP ${res.status} — ${res.statusText || 'Error'}` };
      } catch (err: any) {
        return { ...test, status: 'fail' as const, responseMs: null, statusCode: null, message: err?.name === 'TimeoutError' ? 'Timeout after 8s' : `Network error: ${err?.message || 'Unknown'}` };
      }
    }));
    const apiResults = await Promise.all(API_TESTS.map(async (test) => {
      const t0 = performance.now();
      try {
        const opts: RequestInit = { method: test.method, signal: AbortSignal.timeout(10000) };
        if (test.body) { opts.headers = { 'Content-Type': 'application/json' }; opts.body = test.body; }
        const res = await fetch(test.url, opts);
        const ms = Math.round(performance.now() - t0);
        const isOk = res.ok || (test.id === 'api-ai' && res.status < 500);
        const status = isOk ? (ms > 4000 ? 'warn' as const : 'pass' as const) : 'fail' as const;
        return { ...test, status, responseMs: ms, statusCode: res.status, message: isOk ? ms > 4000 ? `Slow response (${ms}ms)` : `OK — ${ms}ms · HTTP ${res.status}` : `HTTP ${res.status} — ${res.statusText || 'Error'}` };
      } catch (err: any) {
        return { ...test, status: 'fail' as const, responseMs: null, statusCode: null, message: err?.name === 'TimeoutError' ? 'Timeout after 10s' : `Network error: ${err?.message || 'Unknown'}` };
      }
    }));
    const supabaseResults = await Promise.all(SUPABASE_TESTS.map(async (test) => {
      const t0 = performance.now();
      try {
        if (test.table === '__auth__') {
          const { data: { session }, error } = await supabase.auth.getSession();
          const ms = Math.round(performance.now() - t0);
          if (error) throw error;
          return { ...test, url: 'supabase://__auth__', status: ms > 3000 ? 'warn' as const : 'pass' as const, responseMs: ms, statusCode: 200, message: session ? `Authenticated · ${ms}ms` : `No session · ${ms}ms` };
        } else {
          const { error, count } = await supabase.from(test.table).select('*', { count: 'exact', head: true });
          const ms = Math.round(performance.now() - t0);
          if (error) throw error;
          return { ...test, url: `supabase://${test.table}`, status: ms > 2000 ? 'warn' as const : 'pass' as const, responseMs: ms, statusCode: 200, message: `${count ?? 0} rows · ${ms}ms` };
        }
      } catch (err: any) {
        return { ...test, url: `supabase://${test.table}`, status: 'fail' as const, responseMs: null, statusCode: null, message: err?.message || 'Query failed' };
      }
    }));
    const allResults = [...routeResults, ...apiResults, ...supabaseResults];
    const passed = allResults.filter(t => t.status === 'pass').length;
    const failed = allResults.filter(t => t.status === 'fail').length;
    const warned = allResults.filter(t => t.status === 'warn').length;
    setHealthData({ tests: allResults, summary: { total: allResults.length, passed, failed, warned }, lastRun: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }), runDurationMs: Math.round(performance.now() - startTime) });
    setHealthRunning(false);
  };

  const toggleHealthAutoRun = () => {
    if (healthAutoRun) { if (healthIntervalRef) clearInterval(healthIntervalRef); setHealthIntervalRef(null); setHealthAutoRun(false); }
    else { const interval = setInterval(runHealthChecks, 60000); setHealthIntervalRef(interval); setHealthAutoRun(true); }
  };

  // ── Projects CRUD ──
  const saveProject = async () => {
    const payload = { title: projectForm.title, description: projectForm.description, technologies: projectForm.technologies.split(',').map(t => t.trim()).filter(Boolean), status: projectForm.status, featured: projectForm.featured };
    try {
      if (editingProject) { const { error } = await supabase.from('projects').update(payload).eq('id', editingProject.id); if (error) throw error; toast.success('Project updated'); }
      else { const { error } = await supabase.from('projects').insert(payload); if (error) throw error; toast.success('Project added'); }
      setShowForm(false); setEditingProject(null); setProjectForm({ title: '', description: '', technologies: '', status: 'active', featured: false }); loadData();
    } catch (err: any) { toast.error(err?.message || 'Save failed'); }
  };
  const deleteProject = async (id: string) => {
    if (!confirm('Delete this project?')) return;
    const { error } = await supabase.from('projects').delete().eq('id', id);
    if (error) { toast.error('Delete failed'); return; }
    toast.success('Deleted'); loadData();
  };
  const editProject = (p: Project) => { setEditingProject(p); setProjectForm({ title: p.title, description: p.description, technologies: p.technologies?.join(', ') || '', status: p.status, featured: p.featured }); setShowForm(true); };

  // ── Milestones CRUD ──
  const saveMilestone = async () => {
    const payload = { date_label: milestoneForm.date_label, title: milestoneForm.title, subtitle: milestoneForm.subtitle, description: milestoneForm.description, tags: milestoneForm.tags.split(',').map(t => t.trim()).filter(Boolean), icon: milestoneForm.icon, color: milestoneForm.color };
    try {
      if (editingMilestone) { const { error } = await supabase.from('journey_milestones').update(payload).eq('id', editingMilestone.id); if (error) throw error; toast.success('Milestone updated'); }
      else { const { error } = await supabase.from('journey_milestones').insert(payload); if (error) throw error; toast.success('Milestone added'); }
      setShowForm(false); setEditingMilestone(null); setMilestoneForm({ date_label: '', title: '', subtitle: '', description: '', tags: '', icon: '🌱', color: '#00D4FF' }); loadData();
    } catch (err: any) { toast.error(err?.message || 'Save failed'); }
  };
  const deleteMilestone = async (id: string) => {
    if (!confirm('Delete this milestone?')) return;
    const { error } = await supabase.from('journey_milestones').delete().eq('id', id);
    if (error) { toast.error('Delete failed'); return; }
    toast.success('Deleted'); loadData();
  };
  const editMilestone = (m: Milestone) => { setEditingMilestone(m); setMilestoneForm({ date_label: m.date_label, title: m.title, subtitle: m.subtitle, description: m.description, tags: m.tags?.join(', ') || '', icon: m.icon, color: m.color }); setShowForm(true); };

  // ── Experiments CRUD ──
  const saveExperiment = async () => {
    const payload = { title: experimentForm.title, description: experimentForm.description, category: experimentForm.category, tags: experimentForm.tags.split(',').map(t => t.trim()).filter(Boolean), status: experimentForm.status };
    try {
      if (editingExperiment) { const { error } = await supabase.from('experiments').update(payload).eq('id', editingExperiment.id); if (error) throw error; toast.success('Experiment updated'); }
      else { const { error } = await supabase.from('experiments').insert(payload); if (error) throw error; toast.success('Experiment added'); }
      setShowForm(false); setEditingExperiment(null); setExperimentForm({ title: '', description: '', category: 'canvas', tags: '', status: 'live' }); loadData();
    } catch (err: any) { toast.error(err?.message || 'Save failed'); }
  };
  const deleteExperiment = async (id: string) => {
    if (!confirm('Delete this experiment?')) return;
    const { error } = await supabase.from('experiments').delete().eq('id', id);
    if (error) { toast.error('Delete failed'); return; }
    toast.success('Deleted'); loadData();
  };
  const editExperiment = (e: Experiment) => { setEditingExperiment(e); setExperimentForm({ title: e.title, description: e.description, category: e.category, tags: e.tags?.join(', ') || '', status: e.status }); setShowForm(true); };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: '#05070F', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: '"JetBrains Mono", monospace', color: '#00B4FF' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 24, marginBottom: 12 }}>◈</div>
          <div style={{ fontSize: 12, letterSpacing: '0.2em' }}>{'> Loading system...'}</div>
        </div>
      </div>
    );
  }
  if (!user) return null;

  const s = styles;

  return (
    <div style={{ minHeight: '100vh', background: '#05070F', fontFamily: '"JetBrains Mono", monospace' }}>
      <div style={{ position: 'fixed', inset: 0, backgroundImage: 'linear-gradient(rgba(0,180,255,0.015) 1px, transparent 1px), linear-gradient(90deg, rgba(0,180,255,0.015) 1px, transparent 1px)', backgroundSize: '48px 48px', pointerEvents: 'none' }} />

      {/* Admin Sidebar */}
      <div style={{ position: 'fixed', left: 0, top: 0, bottom: 0, width: 230, background: 'rgba(3,5,12,0.98)', borderRight: '1px solid rgba(0,180,255,0.1)', zIndex: 100, display: 'flex', flexDirection: 'column', backdropFilter: 'blur(20px)' }}>
        <div style={{ padding: '22px 20px', borderBottom: '1px solid rgba(0,180,255,0.08)' }}>
          <div style={{ fontSize: 9, letterSpacing: '0.3em', color: 'rgba(0,180,255,0.45)', marginBottom: 6 }}>ADMIN PANEL</div>
          <div style={{ fontSize: 15, fontWeight: 700, color: '#F0F6FF', letterSpacing: '0.02em' }}>fazliddin.dev</div>
          <div style={{ fontSize: 9, color: 'rgba(0,180,255,0.3)', letterSpacing: '0.15em', marginTop: 2 }}>v3.0 · CMS</div>
        </div>
        <nav style={{ flex: 1, padding: '12px 0', overflowY: 'auto' }}>
          {([
            { id: 'overview', label: 'Dashboard', icon: '⬡' },
            { id: 'diagnostic', label: 'Diagnostics', icon: '◎', highlight: true },
            { id: 'projects', label: 'Projects', icon: '◻' },
            { id: 'journey', label: 'Journey', icon: '◈' },
            { id: 'experiments', label: 'Experiments', icon: '⬡' },
            { id: 'content', label: 'Content', icon: '◇' },
            { id: 'languages', label: 'Languages', icon: '◎' },
            { id: 'ai-control', label: 'AI Control', icon: '◉', highlight: true },
            { id: 'backups', label: 'Backups', icon: '◫' },
            { id: 'errors', label: 'Error Logs', icon: '⚠' },
            { id: 'deployment', label: 'Deployment', icon: '⬆' },
            { id: 'monitoring', label: 'Monitoring', icon: '◑' },
            { id: 'health', label: 'Health Checks', icon: '✦' },
          ] as { id: Tab; label: string; icon: string; highlight?: boolean }[]).map((item) => (
            <button
              key={item.id}
              onClick={() => { setActiveTab(item.id); setShowForm(false); }}
              style={{
                display: 'flex', alignItems: 'center', gap: 10,
                width: '100%', textAlign: 'left', padding: '10px 20px',
                background: activeTab === item.id ? 'rgba(0,180,255,0.08)' : 'transparent',
                border: 'none',
                borderLeft: activeTab === item.id ? '2px solid #00B4FF' : '2px solid transparent',
                color: activeTab === item.id ? '#00B4FF' : item.highlight ? 'rgba(0,212,255,0.5)' : 'rgba(240,246,255,0.4)',
                fontSize: 11, letterSpacing: '0.08em', cursor: 'pointer',
                transition: 'all 0.2s cubic-bezier(0.16,1,0.3,1)',
              }}
              onMouseEnter={e => { if (activeTab !== item.id) { (e.currentTarget as HTMLElement).style.color = 'rgba(240,246,255,0.7)'; (e.currentTarget as HTMLElement).style.background = 'rgba(0,180,255,0.04)'; } }}
              onMouseLeave={e => { if (activeTab !== item.id) { (e.currentTarget as HTMLElement).style.color = item.highlight ? 'rgba(0,212,255,0.5)' : 'rgba(240,246,255,0.4)'; (e.currentTarget as HTMLElement).style.background = 'transparent'; } }}
            >
              <span style={{ fontSize: 12, opacity: 0.7 }}>{item.icon}</span>
              {item.label}
              {item.highlight && activeTab !== item.id && <span style={{ marginLeft: 'auto', fontSize: 7, letterSpacing: '0.1em', color: 'rgba(0,212,255,0.4)', border: '1px solid rgba(0,212,255,0.2)', padding: '1px 4px', borderRadius: 2 }}>NEW</span>}
            </button>
          ))}
        </nav>
        <div style={{ padding: '14px 20px', borderTop: '1px solid rgba(0,180,255,0.07)' }}>
          <div style={{ fontSize: 9, color: 'rgba(240,246,255,0.25)', marginBottom: 8, letterSpacing: '0.05em', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.email}</div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <Link href="/homepage" style={{ fontSize: 9, color: 'rgba(0,180,255,0.5)', textDecoration: 'none', letterSpacing: '0.1em' }}>← PORTFOLIO</Link>
            <button onClick={handleSignOut} style={{ fontSize: 9, color: 'rgba(255,80,80,0.55)', background: 'none', border: 'none', cursor: 'pointer', letterSpacing: '0.1em', marginLeft: 'auto' }}>⏻ SIGN OUT</button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div style={{ marginLeft: 230, padding: '32px 36px', minHeight: '100vh', position: 'relative', zIndex: 1 }}>

        {/* ── OVERVIEW ── */}
        {activeTab === 'overview' && (
          <div>
            <div style={{ marginBottom: 28 }}>
              <div style={{ fontSize: 9, letterSpacing: '0.25em', color: 'rgba(0,180,255,0.45)', marginBottom: 8 }}>ADMIN · DASHBOARD</div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                <h1 style={{ ...s.pageTitle, marginBottom: 0 }}>System Overview</h1>
                <button
                  onClick={loadOverviewStatus}
                  disabled={overviewStatusLoading}
                  style={{ ...s.addBtn, fontSize: 10, padding: '5px 12px', opacity: overviewStatusLoading ? 0.5 : 1 }}
                >
                  {overviewStatusLoading ? '◐ Checking...' : '↻ Refresh Status'}
                </button>
              </div>
              <p style={{ fontSize: 11, color: 'rgba(240,246,255,0.3)', letterSpacing: '0.05em' }}>
                Platform health and content summary
                {overviewStatus.lastChecked && (
                  <span style={{ marginLeft: 12, color: 'rgba(0,180,255,0.35)' }}>
                    · Last checked: {overviewStatus.lastChecked}
                  </span>
                )}
              </p>
            </div>

            {/* ── System Status Bar ── */}
            <div style={{
              display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 24,
            }}>
              {[
                {
                  label: 'AI SYSTEM',
                  value: overviewStatus.aiStatus === 'checking' ? 'CHECKING...' : overviewStatus.aiStatus.toUpperCase(),
                  sub: overviewStatus.openAiConnected ? 'OpenAI connected' : 'No provider connected',
                  color: overviewStatus.aiStatus === 'healthy' ? '#68D391' : overviewStatus.aiStatus === 'degraded' ? '#FFB800' : overviewStatus.aiStatus === 'checking' ? '#00B4FF' : '#FF4040',
                  icon: '◉',
                  action: () => setActiveTab('ai-control'),
                  actionLabel: 'Manage →',
                },
                {
                  label: 'TRANSLATIONS',
                  value: overviewStatus.translationStatus === 'checking' ? 'CHECKING...' : overviewStatus.translationStatus.toUpperCase(),
                  sub: overviewStatus.missingKeyCount > 0 ? `${overviewStatus.missingKeyCount} missing keys` : '10 languages loaded',
                  color: overviewStatus.translationStatus === 'healthy' ? '#68D391' : overviewStatus.translationStatus === 'degraded' ? '#FFB800' : '#00B4FF',
                  icon: '◎',
                  action: () => setActiveTab('languages'),
                  actionLabel: 'View →',
                },
                {
                  label: 'DATABASE',
                  value: overviewStatus.dbStatus === 'checking' ? 'CHECKING...' : overviewStatus.dbStatus.toUpperCase(),
                  sub: overviewStatus.errorCount > 0 ? `${overviewStatus.errorCount} unresolved errors` : 'All tables accessible',
                  color: overviewStatus.dbStatus === 'healthy' ? '#68D391' : overviewStatus.dbStatus === 'checking' ? '#00B4FF' : '#FF4040',
                  icon: '◈',
                  action: () => setActiveTab('errors'),
                  actionLabel: 'Logs →',
                },
                {
                  label: 'DIAGNOSTICS',
                  value: 'AVAILABLE',
                  sub: 'Full system scan',
                  color: '#A78BFA',
                  icon: '✦',
                  action: () => setActiveTab('diagnostic'),
                  actionLabel: 'Run →',
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  style={{
                    background: 'rgba(8,12,24,0.9)',
                    border: `1px solid ${stat.color}22`,
                    borderRadius: 10,
                    padding: '16px 18px',
                    position: 'relative',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    transition: 'border-color 0.2s',
                  }}
                  onClick={stat.action}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = `${stat.color}44`; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = `${stat.color}22`; }}
                >
                  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: stat.color, opacity: 0.5 }} />
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <div style={{ width: 7, height: 7, borderRadius: '50%', background: stat.color, boxShadow: `0 0 6px ${stat.color}` }} />
                    <span style={{ fontSize: 9, letterSpacing: '0.2em', color: 'rgba(240,246,255,0.35)' }}>{stat.label}</span>
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: stat.color, marginBottom: 4, lineHeight: 1 }}>{stat.value}</div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 9, color: 'rgba(240,246,255,0.25)', letterSpacing: '0.05em' }}>{stat.sub}</span>
                    <span style={{ fontSize: 9, color: stat.color, opacity: 0.6 }}>{stat.actionLabel}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Content stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14, marginBottom: 24 }}>
              {[
                { label: 'Projects', value: projects.length, color: '#00B4FF', icon: '◻', sub: `${projects.filter(p => p.status === 'active').length} active` },
                { label: 'Journey Milestones', value: milestones.length, color: '#A78BFA', icon: '◈', sub: '6 phases' },
                { label: 'Experiments', value: experiments.length, color: '#68D391', icon: '⬡', sub: `${experiments.filter(e => e.status === 'live').length} live` },
                { label: 'Total Page Views', value: analytics.reduce((a, b) => a + b.count, 0), color: '#FFB800', icon: '◉', sub: 'all time' },
              ].map((stat) => (
                <div key={stat.label} style={{ background: 'rgba(8,12,24,0.8)', border: '1px solid rgba(0,180,255,0.1)', borderRadius: 10, padding: '18px 20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                    <span style={{ fontSize: 12, color: stat.color }}>{stat.icon}</span>
                    <span style={{ fontSize: 9, letterSpacing: '0.2em', color: 'rgba(240,246,255,0.35)' }}>{stat.label.toUpperCase()}</span>
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 700, color: stat.color, marginBottom: 4, lineHeight: 1 }}>{stat.value}</div>
                  <div style={{ fontSize: 9, color: 'rgba(240,246,255,0.25)', letterSpacing: '0.1em' }}>{stat.sub}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
              <div style={s.card}>
                <h2 style={s.cardTitle}>// top_pages.analytics</h2>
                {analytics.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '32px 0' }}>
                    <div style={{ fontSize: 28, marginBottom: 8, opacity: 0.3 }}>◎</div>
                    <p style={s.muted}>No analytics data yet.</p>
                  </div>
                ) : (
                  <div>
                    {analytics.slice(0, 8).map((a) => {
                      const maxCount = analytics[0]?.count || 1;
                      const pct = (a.count / maxCount) * 100;
                      return (
                        <div key={a.page} style={{ marginBottom: 10 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                            <span style={{ fontSize: 11, color: 'rgba(240,246,255,0.65)' }}>{a.page}</span>
                            <span style={{ fontSize: 11, color: '#00B4FF', marginLeft: 'auto' }}>{a.count}</span>
                          </div>
                          <div style={{ height: 3, background: 'rgba(0,180,255,0.08)', borderRadius: 2 }}>
                            <div style={{ height: '100%', width: `${pct}%`, background: 'linear-gradient(90deg, #0066FF, #00B4FF)', borderRadius: 2 }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
              <div style={s.card}>
                <h2 style={s.cardTitle}>// content_status</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {[
                    { label: 'Projects (active)', value: projects.filter(p => p.status === 'active').length, total: Math.max(projects.length, 1), color: '#00B4FF' },
                    { label: 'Experiments (live)', value: experiments.filter(e => e.status === 'live').length, total: Math.max(experiments.length, 1), color: '#68D391' },
                    { label: 'Journey milestones', value: milestones.length, total: 6, color: '#A78BFA' },
                    { label: 'Languages supported', value: 10, total: 10, color: '#FFB800' },
                  ].map(item => (
                    <div key={item.label}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                        <span style={{ fontSize: 11, color: 'rgba(240,246,255,0.55)' }}>{item.label}</span>
                        <span style={{ fontSize: 11, color: item.color }}>{item.value}/{item.total}</span>
                      </div>
                      <div style={{ height: 3, background: 'rgba(0,180,255,0.06)', borderRadius: 2 }}>
                        <div style={{ height: '100%', width: `${Math.min((item.value / item.total) * 100, 100)}%`, background: item.color, borderRadius: 2, opacity: 0.7 }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div style={s.card}>
              <h2 style={s.cardTitle}>// quick_actions</h2>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                {[
                  { label: 'Add Project', tab: 'projects' as Tab },
                  { label: 'Add Milestone', tab: 'journey' as Tab },
                  { label: 'Add Experiment', tab: 'experiments' as Tab },
                  { label: 'Edit Translations', tab: 'languages' as Tab },
                  { label: 'AI Control', tab: 'ai-control' as Tab },
                  { label: 'Diagnostics', tab: 'diagnostic' as Tab },
                  { label: 'Backups', tab: 'backups' as Tab },
                  { label: 'Error Logs', tab: 'errors' as Tab },
                  { label: 'Monitoring', tab: 'monitoring' as Tab },
                  { label: 'Health Checks', tab: 'health' as Tab },
                ].map(action => (
                  <button key={action.label} onClick={() => { setActiveTab(action.tab); setShowForm(action.tab === 'projects' || action.tab === 'journey' || action.tab === 'experiments'); }} style={s.addBtn}>
                    → {action.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── DIAGNOSTIC DASHBOARD ── */}
        {activeTab === 'diagnostic' && (
          <div>
            <div style={{ marginBottom: 28 }}>
              <div style={{ fontSize: 9, letterSpacing: '0.25em', color: 'rgba(0,180,255,0.45)', marginBottom: 8 }}>ADMIN · OBSERVABILITY</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 4 }}>
                <h1 style={{ ...s.pageTitle, marginBottom: 0 }}>Diagnostic Dashboard</h1>
                <button onClick={runDiagnostic} disabled={diagnosticLoading} style={{ ...s.addBtn, fontSize: 10, padding: '5px 12px', opacity: diagnosticLoading ? 0.5 : 1 }}>
                  {diagnosticLoading ? '◐ Running...' : '↻ Refresh'}
                </button>
              </div>
              <p style={{ fontSize: 11, color: 'rgba(240,246,255,0.3)' }}>AI status · Translation health · Content loading · Provider state · Runtime logs</p>
            </div>

            {diagnosticLoading && !diagnosticData ? (
              <div style={{ textAlign: 'center', padding: '60px 0' }}>
                <div style={{ fontSize: 28, marginBottom: 12, opacity: 0.3 }}>◐</div>
                <p style={s.muted}>Running diagnostics...</p>
              </div>
            ) : diagnosticData ? (
              <>
                {/* Status cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 20 }}>
                  {[
                    {
                      label: 'AI SYSTEM',
                      value: diagnosticData.aiStatus.toUpperCase(),
                      sub: `${diagnosticData.aiSuccessCount} ok · ${diagnosticData.aiFailureCount} failed`,
                      color: diagnosticData.aiStatus === 'healthy' ? '#68D391' : diagnosticData.aiStatus === 'degraded' ? '#FFB800' : '#FF4040',
                      icon: '◉',
                    },
                    {
                      label: 'TRANSLATIONS',
                      value: diagnosticData.translationStatus.toUpperCase(),
                      sub: `${diagnosticData.missingKeyCount} missing keys`,
                      color: diagnosticData.translationStatus === 'healthy' ? '#68D391' : diagnosticData.translationStatus === 'degraded' ? '#FFB800' : '#FF4040',
                      icon: '◎',
                    },
                    {
                      label: 'DATA FETCHES',
                      value: diagnosticData.dataFetchFailureCount === 0 ? 'HEALTHY' : 'ERRORS',
                      sub: `${diagnosticData.dataFetchFailureCount} failures`,
                      color: diagnosticData.dataFetchFailureCount === 0 ? '#68D391' : '#FF4040',
                      icon: '◈',
                    },
                    {
                      label: 'ACTIVE LANGUAGE',
                      value: diagnosticData.activeLanguage.toUpperCase(),
                      sub: 'Current site language',
                      color: '#00B4FF',
                      icon: '◇',
                    },
                  ].map(kpi => (
                    <div key={kpi.label} style={{ background: 'rgba(8,12,24,0.8)', border: '1px solid rgba(0,180,255,0.1)', borderRadius: 10, padding: '18px 20px', position: 'relative', overflow: 'hidden' }}>
                      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: kpi.color, opacity: 0.6 }} />
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                        <span style={{ fontSize: 12, color: kpi.color }}>{kpi.icon}</span>
                        <span style={{ fontSize: 9, letterSpacing: '0.2em', color: 'rgba(240,246,255,0.35)' }}>{kpi.label}</span>
                      </div>
                      <div style={{ fontSize: 18, fontWeight: 700, color: kpi.color, marginBottom: 4, lineHeight: 1 }}>{kpi.value}</div>
                      <div style={{ fontSize: 9, color: 'rgba(240,246,255,0.25)', letterSpacing: '0.1em' }}>{kpi.sub}</div>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
                  {/* AI Provider States */}
                  <div style={s.card}>
                    <h2 style={s.cardTitle}>// ai_provider_connection_state</h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {Object.entries(diagnosticData.providerStates).map(([provider, status]) => {
                        const color = status === 'connected' ? '#68D391' : '#FF4040';
                        const providerLabels: Record<string, string> = { OPEN_AI: 'OpenAI (GPT)', ANTHROPIC: 'Anthropic (Claude)', GEMINI: 'Google Gemini', PERPLEXITY: 'Perplexity' };
                        return (
                          <div key={provider} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', background: 'rgba(0,180,255,0.03)', border: '1px solid rgba(0,180,255,0.07)', borderRadius: 6 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <div style={{ width: 7, height: 7, borderRadius: '50%', background: color, boxShadow: `0 0 6px ${color}` }} />
                              <span style={{ fontSize: 11, color: 'rgba(240,246,255,0.65)' }}>{providerLabels[provider] || provider}</span>
                            </div>
                            <span style={{ ...s.badge, color, borderColor: `${color}33`, fontSize: 9 }}>{status.toUpperCase()}</span>
                          </div>
                        );
                      })}
                    </div>
                    <div style={{ marginTop: 12, padding: '8px 12px', background: 'rgba(255,184,0,0.04)', border: '1px solid rgba(255,184,0,0.12)', borderRadius: 4 }}>
                      <p style={{ fontSize: 10, color: 'rgba(255,184,0,0.6)', margin: 0 }}>
                        ⚠ Set API keys in .env to connect providers. Missing keys = AI unavailable.
                      </p>
                    </div>
                  </div>

                  {/* Content Health */}
                  <div style={s.card}>
                    <h2 style={s.cardTitle}>// content_loading_health</h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {diagnosticData.contentHealth.map(item => {
                        const color = item.status === 'ok' ? '#68D391' : item.status === 'warn' ? '#FFB800' : '#FF4040';
                        return (
                          <div key={item.section} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', background: 'rgba(0,180,255,0.03)', border: '1px solid rgba(0,180,255,0.07)', borderRadius: 6 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <div style={{ width: 7, height: 7, borderRadius: '50%', background: color }} />
                              <span style={{ fontSize: 11, color: 'rgba(240,246,255,0.65)' }}>{item.section}</span>
                            </div>
                            <span style={{ fontSize: 10, color, fontFamily: '"JetBrains Mono", monospace' }}>{item.detail}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
                  {/* AI Request Timeline */}
                  <div style={s.card}>
                    <h2 style={s.cardTitle}>// ai_request_timeline</h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {[
                        { label: 'Successful requests', value: diagnosticData.aiSuccessCount, color: '#68D391' },
                        { label: 'Failed requests', value: diagnosticData.aiFailureCount, color: '#FF4040' },
                      ].map(item => (
                        <div key={item.label}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                            <span style={{ fontSize: 11, color: 'rgba(240,246,255,0.55)' }}>{item.label}</span>
                            <span style={{ fontSize: 13, fontWeight: 700, color: item.color }}>{item.value}</span>
                          </div>
                          <div style={{ height: 3, background: 'rgba(0,180,255,0.06)', borderRadius: 2 }}>
                            <div style={{ height: '100%', width: `${Math.min((item.value / Math.max(diagnosticData.aiSuccessCount + diagnosticData.aiFailureCount, 1)) * 100, 100)}%`, background: item.color, borderRadius: 2, opacity: 0.7 }} />
                          </div>
                        </div>
                      ))}
                      <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ fontSize: 10, color: 'rgba(240,246,255,0.35)' }}>Last success</span>
                          <span style={{ fontSize: 10, color: '#68D391', fontFamily: '"JetBrains Mono", monospace' }}>
                            {diagnosticData.lastAISuccess ? new Date(diagnosticData.lastAISuccess).toLocaleTimeString() : 'Never'}
                          </span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ fontSize: 10, color: 'rgba(240,246,255,0.35)' }}>Last failure</span>
                          <span style={{ fontSize: 10, color: '#FF6060', fontFamily: '"JetBrains Mono", monospace' }}>
                            {diagnosticData.lastAIFailure ? new Date(diagnosticData.lastAIFailure).toLocaleTimeString() : 'None'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Missing Translation Keys */}
                  <div style={s.card}>
                    <h2 style={s.cardTitle}>// missing_translation_keys ({diagnosticData.missingKeyCount})</h2>
                    {diagnosticData.missingKeyCount === 0 ? (
                      <div style={{ textAlign: 'center', padding: '20px 0' }}>
                        <div style={{ fontSize: 20, marginBottom: 6, color: '#68D391' }}>✓</div>
                        <p style={{ fontSize: 11, color: '#68D391' }}>No missing translation keys detected</p>
                      </div>
                    ) : (
                      <div style={{ maxHeight: 200, overflowY: 'auto' }}>
                        {diagnosticData.missingKeys.map(key => (
                          <div key={key} style={{ padding: '4px 0', borderBottom: '1px solid rgba(0,180,255,0.04)', fontSize: 10, color: 'rgba(255,184,0,0.7)', fontFamily: '"JetBrains Mono", monospace' }}>
                            ⚠ {key}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Recent Runtime Logs */}
                <div style={s.card}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                    <h2 style={{ ...s.cardTitle, marginBottom: 0 }}>// recent_runtime_logs ({diagnosticData.recentLogs.length})</h2>
                    <button onClick={() => { logger.clearStats(); runDiagnostic(); }} style={{ ...s.cancelBtn, fontSize: 9, padding: '3px 10px' }}>CLEAR LOGS</button>
                  </div>
                  {diagnosticData.recentLogs.length === 0 ? (
                    <p style={s.muted}>No runtime logs. System is clean.</p>
                  ) : (
                    <div style={{ maxHeight: 300, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {diagnosticData.recentLogs.map((log: any) => {
                        const levelColor = log.level === 'error' ? '#FF6060' : log.level === 'warn' ? '#FFB800' : 'rgba(0,180,255,0.6)';
                        const catColor = log.category === 'ai' ? '#A78BFA' : log.category === 'translation' ? '#FFB800' : log.category === 'data' ? '#68D391' : 'rgba(240,246,255,0.4)';
                        return (
                          <div key={log.id} style={{ display: 'flex', gap: 10, padding: '6px 10px', background: log.level === 'error' ? 'rgba(255,80,80,0.04)' : 'rgba(0,180,255,0.02)', border: `1px solid ${log.level === 'error' ? 'rgba(255,80,80,0.1)' : 'rgba(0,180,255,0.06)'}`, borderRadius: 4, alignItems: 'flex-start' }}>
                            <span style={{ fontSize: 8, letterSpacing: '0.1em', color: levelColor, minWidth: 36, flexShrink: 0, marginTop: 1 }}>{log.level.toUpperCase()}</span>
                            <span style={{ fontSize: 8, letterSpacing: '0.1em', color: catColor, minWidth: 60, flexShrink: 0, marginTop: 1 }}>{log.category.toUpperCase()}</span>
                            <span style={{ fontSize: 10, color: 'rgba(240,246,255,0.65)', flex: 1, lineHeight: 1.5 }}>{log.message}</span>
                            <span style={{ fontSize: 9, color: 'rgba(240,246,255,0.2)', flexShrink: 0, fontFamily: '"JetBrains Mono", monospace' }}>{new Date(log.timestamp).toLocaleTimeString()}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '60px 0' }}>
                <div style={{ fontSize: 28, marginBottom: 12, opacity: 0.3 }}>◎</div>
                <p style={s.muted}>Click Refresh to run diagnostics.</p>
                <button onClick={runDiagnostic} style={{ ...s.addBtn, marginTop: 12 }}>RUN DIAGNOSTICS</button>
              </div>
            )}
          </div>
        )}

        {/* ── AI CONTROL ── */}
        {activeTab === 'ai-control' && (
          <div>
            <div style={{ marginBottom: 28 }}>
              <div style={{ fontSize: 9, letterSpacing: '0.25em', color: 'rgba(0,180,255,0.45)', marginBottom: 8 }}>ADMIN · AI SYSTEM</div>
              <h1 style={{ ...s.pageTitle, marginBottom: 4 }}>AI Control Layer</h1>
              <p style={{ fontSize: 11, color: 'rgba(240,246,255,0.3)' }}>Enable/disable AI · Provider status · Request logs · System prompt · Language behavior</p>
            </div>

            {/* Master toggle */}
            <div style={{ ...s.card, marginBottom: 20, borderColor: aiEnabled ? 'rgba(104,211,145,0.2)' : 'rgba(255,80,80,0.2)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <h2 style={{ ...s.cardTitle, marginBottom: 4 }}>// ai_master_switch</h2>
                  <p style={{ fontSize: 11, color: 'rgba(240,246,255,0.4)', margin: 0 }}>
                    {aiEnabled ? 'AI assistant is active and accepting requests.' : 'AI assistant is disabled. Users will see a fallback message.'}
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ fontSize: 11, color: aiEnabled ? '#68D391' : '#FF6060', fontWeight: 600 }}>{aiEnabled ? 'ENABLED' : 'DISABLED'}</span>
                  <button
                    onClick={() => setAiEnabled(!aiEnabled)}
                    style={{ width: 52, height: 28, borderRadius: 14, background: aiEnabled ? 'rgba(104,211,145,0.2)' : 'rgba(255,80,80,0.1)', border: `1px solid ${aiEnabled ? 'rgba(104,211,145,0.4)' : 'rgba(255,80,80,0.3)'}`, cursor: 'pointer', position: 'relative', transition: 'all 0.25s', flexShrink: 0 }}
                  >
                    <div style={{ position: 'absolute', top: 4, left: aiEnabled ? 26 : 4, width: 18, height: 18, borderRadius: '50%', background: aiEnabled ? '#68D391' : '#FF6060', transition: 'left 0.25s cubic-bezier(0.34,1.56,0.64,1)', boxShadow: `0 0 8px ${aiEnabled ? '#68D391' : '#FF6060'}` }} />
                  </button>
                </div>
              </div>
            </div>

            {/* Provider status */}
            <div style={{ ...s.card, marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <h2 style={{ ...s.cardTitle, marginBottom: 0 }}>// provider_connection_status</h2>
                <button onClick={checkProviderStatus} style={{ ...s.addBtn, fontSize: 10, padding: '5px 12px' }}>↻ Recheck</button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {Object.entries(aiProviderStatus).map(([provider, status]) => {
                  const color = status === 'connected' ? '#68D391' : status === 'checking' ? '#FFB800' : '#FF4040';
                  const providerLabels: Record<string, string> = { OPEN_AI: 'OpenAI (GPT-4)', ANTHROPIC: 'Anthropic (Claude)', GEMINI: 'Google Gemini', PERPLEXITY: 'Perplexity Sonar' };
                  const isActive = aiProvider === provider;
                  return (
                    <div
                      key={provider}
                      onClick={() => status === 'connected' && setAiProvider(provider as any)}
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', background: isActive ? 'rgba(0,180,255,0.06)' : 'rgba(0,180,255,0.02)', border: `1px solid ${isActive ? 'rgba(0,180,255,0.25)' : 'rgba(0,180,255,0.07)'}`, borderRadius: 6, cursor: status === 'connected' ? 'pointer' : 'default' }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: color, boxShadow: `0 0 6px ${color}`, animation: status === 'checking' ? 'pulse 1s infinite' : 'none' }} />
                        <div>
                          <div style={{ fontSize: 11, color: 'rgba(240,246,255,0.75)', fontWeight: isActive ? 600 : 400 }}>{providerLabels[provider] || provider}</div>
                          {isActive && <div style={{ fontSize: 9, color: '#00B4FF', letterSpacing: '0.1em' }}>ACTIVE PROVIDER</div>}
                        </div>
                      </div>
                      <span style={{ ...s.badge, color, borderColor: `${color}33`, fontSize: 9 }}>
                        {status === 'checking' ? 'CHECKING...' : status.toUpperCase()}
                      </span>
                    </div>
                  );
                })}
              </div>
              <p style={{ fontSize: 10, color: 'rgba(240,246,255,0.25)', marginTop: 12, lineHeight: 1.6 }}>
                Click a connected provider to set it as active. Missing = API key not configured in .env
              </p>
            </div>

            {/* Request stats */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
              <div style={s.card}>
                <h2 style={s.cardTitle}>// request_statistics</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {[
                    { label: 'Successful requests (session)', value: aiStats.successCount, color: '#68D391' },
                    { label: 'Failed requests (session)', value: aiStats.failureCount, color: '#FF4040' },
                  ].map(item => (
                    <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid rgba(0,180,255,0.06)' }}>
                      <span style={{ fontSize: 11, color: 'rgba(240,246,255,0.5)' }}>{item.label}</span>
                      <span style={{ fontSize: 18, fontWeight: 700, color: item.color }}>{item.value}</span>
                    </div>
                  ))}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid rgba(0,180,255,0.06)' }}>
                    <span style={{ fontSize: 11, color: 'rgba(240,246,255,0.5)' }}>Last successful request</span>
                    <span style={{ fontSize: 10, color: '#68D391', fontFamily: '"JetBrains Mono", monospace' }}>
                      {aiStats.lastSuccess ? new Date(aiStats.lastSuccess).toLocaleTimeString() : 'None this session'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0' }}>
                    <span style={{ fontSize: 11, color: 'rgba(240,246,255,0.5)' }}>Last failed request</span>
                    <span style={{ fontSize: 10, color: '#FF6060', fontFamily: '"JetBrains Mono", monospace' }}>
                      {aiStats.lastFailure ? new Date(aiStats.lastFailure).toLocaleTimeString() : 'None this session'}
                    </span>
                  </div>
                </div>
              </div>

              <div style={s.card}>
                <h2 style={s.cardTitle}>// language_behavior</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {[
                    { key: 'follow_site', label: 'Follow site language', desc: 'AI responds in the currently selected website language' },
                    { key: 'always_english', label: 'Always English', desc: 'AI always responds in English regardless of site language' },
                  ].map(opt => (
                    <div
                      key={opt.key}
                      onClick={() => setAiLanguageBehavior(opt.key as any)}
                      style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '12px', background: aiLanguageBehavior === opt.key ? 'rgba(0,180,255,0.06)' : 'rgba(0,180,255,0.02)', border: `1px solid ${aiLanguageBehavior === opt.key ? 'rgba(0,180,255,0.25)' : 'rgba(0,180,255,0.07)'}`, borderRadius: 6, cursor: 'pointer' }}
                    >
                      <div style={{ width: 16, height: 16, borderRadius: '50%', border: `2px solid ${aiLanguageBehavior === opt.key ? '#00B4FF' : 'rgba(0,180,255,0.3)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1 }}>
                        {aiLanguageBehavior === opt.key && <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#00B4FF' }} />}
                      </div>
                      <div>
                        <div style={{ fontSize: 12, color: '#E8F4FF', marginBottom: 2 }}>{opt.label}</div>
                        <div style={{ fontSize: 10, color: 'rgba(240,246,255,0.4)' }}>{opt.desc}</div>
                      </div>
                    </div>
                  ))}
                  <div style={{ marginTop: 4, display: 'flex', alignItems: 'center', gap: 10 }}>
                    <input
                      type="checkbox"
                      id="internal-only"
                      checked={aiInternalOnly}
                      onChange={e => setAiInternalOnly(e.target.checked)}
                      style={{ accentColor: '#00B4FF' }}
                    />
                    <label htmlFor="internal-only" style={{ fontSize: 11, color: 'rgba(240,246,255,0.6)', cursor: 'pointer' }}>
                      Internal content only (no live web search)
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* System prompt */}
            <div style={{ ...s.card, marginBottom: 20 }}>
              <h2 style={s.cardTitle}>// system_prompt_config</h2>
              <p style={{ fontSize: 11, color: 'rgba(240,246,255,0.35)', marginBottom: 12, lineHeight: 1.6 }}>
                Override the default system prompt. Leave empty to use the built-in portfolio context prompt.
              </p>
              <textarea
                value={aiSystemPrompt}
                onChange={e => setAiSystemPrompt(e.target.value)}
                placeholder="Enter custom system prompt... (leave empty for default)"
                style={{ ...s.input, minHeight: 120, resize: 'vertical' as const, width: '100%', boxSizing: 'border-box' }}
              />
              <div style={{ marginTop: 12, display: 'flex', gap: 10 }}>
                <button onClick={() => { toast.success('AI settings saved (session only)'); }} style={s.saveBtn}>SAVE SETTINGS</button>
                <button onClick={() => setAiSystemPrompt('')} style={s.cancelBtn}>RESET TO DEFAULT</button>
              </div>
            </div>

            {/* Failed request logs */}
            <div style={s.card}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <h2 style={{ ...s.cardTitle, marginBottom: 0 }}>// failed_request_logs</h2>
                <button onClick={loadAIControlLogs} style={{ ...s.addBtn, fontSize: 10, padding: '5px 12px' }}>↻ Refresh</button>
              </div>
              {aiControlLogs.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '24px 0' }}>
                  <div style={{ fontSize: 20, marginBottom: 6, color: '#68D391' }}>✓</div>
                  <p style={{ fontSize: 11, color: '#68D391' }}>No AI error logs found</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {aiControlLogs.map(log => (
                    <div key={log.id} style={{ ...s.listItem, borderColor: log.resolved ? 'rgba(0,180,255,0.06)' : 'rgba(255,80,80,0.15)', opacity: log.resolved ? 0.5 : 1 }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 11, color: log.resolved ? 'rgba(232,244,255,0.4)' : '#FF6060', marginBottom: 4 }}>{log.error_message?.slice(0, 100)}</div>
                        <div style={{ fontSize: 9, color: 'rgba(232,244,255,0.25)' }}>{log.page} · {new Date(log.created_at).toLocaleString()}</div>
                      </div>
                      {log.resolved && <span style={{ ...s.badge, color: '#68D391', borderColor: 'rgba(104,211,145,0.3)' }}>RESOLVED</span>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── PROJECTS ── */}
        {activeTab === 'projects' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h1 style={s.pageTitle}>Projects</h1>
              <button onClick={() => { setEditingProject(null); setProjectForm({ title: '', description: '', technologies: '', status: 'active', featured: false }); setShowForm(true); }} style={s.addBtn}>+ ADD PROJECT</button>
            </div>
            {showForm && (
              <div style={s.formCard}>
                <h3 style={s.formTitle}>{editingProject ? '// edit_project' : '// new_project'}</h3>
                <div style={s.formGrid}>
                  <div><label style={s.label}>TITLE</label><input style={s.input} value={projectForm.title} onChange={e => setProjectForm(p => ({ ...p, title: e.target.value }))} placeholder="Project title" /></div>
                  <div><label style={s.label}>STATUS</label><select style={s.input} value={projectForm.status} onChange={e => setProjectForm(p => ({ ...p, status: e.target.value }))}><option value="active">Active</option><option value="draft">Draft</option><option value="archived">Archived</option></select></div>
                </div>
                <div style={{ marginBottom: 16 }}><label style={s.label}>DESCRIPTION</label><textarea style={{ ...s.input, minHeight: 80, resize: 'vertical' as const }} value={projectForm.description} onChange={e => setProjectForm(p => ({ ...p, description: e.target.value }))} placeholder="Project description" /></div>
                <div style={{ marginBottom: 16 }}><label style={s.label}>TECHNOLOGIES (comma-separated)</label><input style={s.input} value={projectForm.technologies} onChange={e => setProjectForm(p => ({ ...p, technologies: e.target.value }))} placeholder="React, TypeScript, Supabase" /></div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}><input type="checkbox" checked={projectForm.featured} onChange={e => setProjectForm(p => ({ ...p, featured: e.target.checked }))} id="featured" /><label htmlFor="featured" style={{ fontSize: 11, color: 'rgba(232,244,255,0.6)', letterSpacing: '0.1em' }}>FEATURED</label></div>
                <div style={{ display: 'flex', gap: 12 }}><button onClick={saveProject} style={s.saveBtn}>SAVE</button><button onClick={() => { setShowForm(false); setEditingProject(null); }} style={s.cancelBtn}>CANCEL</button></div>
              </div>
            )}
            {dataLoading ? <p style={s.muted}>Loading...</p> : (
              <div style={{ display: 'grid', gap: 12 }}>
                {projects.map(p => (
                  <div key={p.id} style={s.listItem}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                        <span style={{ fontSize: 13, fontWeight: 600, color: '#E8F4FF' }}>{p.title}</span>
                        <span style={{ ...s.badge, color: p.status === 'active' ? '#68D391' : 'rgba(232,244,255,0.3)', borderColor: p.status === 'active' ? 'rgba(104,211,145,0.3)' : 'rgba(240,246,255,0.1)' }}>{p.status}</span>
                        {p.featured && <span style={{ ...s.badge, color: '#FFB800', borderColor: 'rgba(255,184,0,0.3)' }}>FEATURED</span>}
                      </div>
                      <p style={{ fontSize: 11, color: 'rgba(232,244,255,0.4)', margin: 0 }}>{p.description?.slice(0, 80)}</p>
                      {p.technologies?.length > 0 && <div style={{ display: 'flex', gap: 4, marginTop: 6, flexWrap: 'wrap' }}>{p.technologies.slice(0, 4).map((tech: string) => <span key={tech} style={s.tag}>{tech}</span>)}</div>}
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}><button onClick={() => editProject(p)} style={s.editBtn}>EDIT</button><button onClick={() => deleteProject(p.id)} style={s.deleteBtn}>DEL</button></div>
                  </div>
                ))}
                {projects.length === 0 && !dataLoading && <div style={{ textAlign: 'center', padding: '40px 0' }}><div style={{ fontSize: 28, marginBottom: 8, opacity: 0.3 }}>◻</div><p style={s.muted}>No projects yet.</p></div>}
              </div>
            )}
          </div>
        )}

        {/* ── JOURNEY ── */}
        {activeTab === 'journey' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h1 style={s.pageTitle}>Developer Journey</h1>
              <button onClick={() => { setEditingMilestone(null); setMilestoneForm({ date_label: '', title: '', subtitle: '', description: '', tags: '', icon: '🌱', color: '#00D4FF' }); setShowForm(true); }} style={s.addBtn}>+ ADD MILESTONE</button>
            </div>
            {showForm && (
              <div style={s.formCard}>
                <h3 style={s.formTitle}>{editingMilestone ? '// edit_milestone' : '// new_milestone'}</h3>
                <div style={s.formGrid}>
                  <div><label style={s.label}>DATE LABEL</label><input style={s.input} value={milestoneForm.date_label} onChange={e => setMilestoneForm(p => ({ ...p, date_label: e.target.value }))} placeholder="Sep 2023" /></div>
                  <div><label style={s.label}>ICON</label><input style={s.input} value={milestoneForm.icon} onChange={e => setMilestoneForm(p => ({ ...p, icon: e.target.value }))} placeholder="🌱" /></div>
                </div>
                <div style={{ marginBottom: 16 }}><label style={s.label}>TITLE</label><input style={s.input} value={milestoneForm.title} onChange={e => setMilestoneForm(p => ({ ...p, title: e.target.value }))} placeholder="Milestone title" /></div>
                <div style={{ marginBottom: 16 }}><label style={s.label}>SUBTITLE</label><input style={s.input} value={milestoneForm.subtitle} onChange={e => setMilestoneForm(p => ({ ...p, subtitle: e.target.value }))} placeholder="Short subtitle" /></div>
                <div style={{ marginBottom: 16 }}><label style={s.label}>DESCRIPTION</label><textarea style={{ ...s.input, minHeight: 80, resize: 'vertical' as const }} value={milestoneForm.description} onChange={e => setMilestoneForm(p => ({ ...p, description: e.target.value }))} placeholder="Describe this milestone..." /></div>
                <div style={{ marginBottom: 16 }}><label style={s.label}>TAGS (comma-separated)</label><input style={s.input} value={milestoneForm.tags} onChange={e => setMilestoneForm(p => ({ ...p, tags: e.target.value }))} placeholder="HTML, CSS, JavaScript" /></div>
                <div style={{ display: 'flex', gap: 12 }}><button onClick={saveMilestone} style={s.saveBtn}>SAVE</button><button onClick={() => { setShowForm(false); setEditingMilestone(null); }} style={s.cancelBtn}>CANCEL</button></div>
              </div>
            )}
            {dataLoading ? <p style={s.muted}>Loading...</p> : (
              <div style={{ display: 'grid', gap: 12 }}>
                {milestones.map(m => (
                  <div key={m.id} style={s.listItem}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                        <span style={{ fontSize: 16 }}>{m.icon}</span>
                        <span style={{ ...s.badge, color: '#00B4FF', borderColor: 'rgba(0,180,255,0.1)' }}>{m.date_label}</span>
                        <span style={{ fontSize: 13, fontWeight: 600, color: '#E8F4FF' }}>{m.title}</span>
                      </div>
                      <p style={{ fontSize: 11, color: 'rgba(232,244,255,0.4)', margin: 0 }}>{m.subtitle}</p>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}><button onClick={() => editMilestone(m)} style={s.editBtn}>EDIT</button><button onClick={() => deleteMilestone(m.id)} style={s.deleteBtn}>DEL</button></div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── EXPERIMENTS ── */}
        {activeTab === 'experiments' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h1 style={s.pageTitle}>Experiments</h1>
              <button onClick={() => { setEditingExperiment(null); setExperimentForm({ title: '', description: '', category: 'canvas', tags: '', status: 'live' }); setShowForm(true); }} style={s.addBtn}>+ ADD EXPERIMENT</button>
            </div>
            {showForm && (
              <div style={s.formCard}>
                <h3 style={s.formTitle}>{editingExperiment ? '// edit_experiment' : '// new_experiment'}</h3>
                <div style={s.formGrid}>
                  <div><label style={s.label}>TITLE</label><input style={s.input} value={experimentForm.title} onChange={e => setExperimentForm(p => ({ ...p, title: e.target.value }))} placeholder="Experiment title" /></div>
                  <div><label style={s.label}>CATEGORY</label><select style={s.input} value={experimentForm.category} onChange={e => setExperimentForm(p => ({ ...p, category: e.target.value }))}><option value="canvas">Canvas</option><option value="css">CSS</option><option value="javascript">JavaScript</option><option value="ui">UI</option><option value="animation">Animation</option></select></div>
                </div>
                <div style={{ marginBottom: 16 }}><label style={s.label}>DESCRIPTION</label><textarea style={{ ...s.input, minHeight: 80, resize: 'vertical' as const }} value={experimentForm.description} onChange={e => setExperimentForm(p => ({ ...p, description: e.target.value }))} placeholder="Describe the experiment..." /></div>
                <div style={{ marginBottom: 16 }}><label style={s.label}>TAGS (comma-separated)</label><input style={s.input} value={experimentForm.tags} onChange={e => setExperimentForm(p => ({ ...p, tags: e.target.value }))} placeholder="Canvas, Animation, JavaScript" /></div>
                <div style={{ marginBottom: 20 }}><label style={s.label}>STATUS</label><select style={s.input} value={experimentForm.status} onChange={e => setExperimentForm(p => ({ ...p, status: e.target.value }))}><option value="live">Live</option><option value="draft">Draft</option><option value="archived">Archived</option></select></div>
                <div style={{ display: 'flex', gap: 12 }}><button onClick={saveExperiment} style={s.saveBtn}>SAVE</button><button onClick={() => { setShowForm(false); setEditingExperiment(null); }} style={s.cancelBtn}>CANCEL</button></div>
              </div>
            )}
            {dataLoading ? <p style={s.muted}>Loading...</p> : (
              <div style={{ display: 'grid', gap: 12 }}>
                {experiments.map(e => (
                  <div key={e.id} style={s.listItem}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                        <span style={{ fontSize: 13, fontWeight: 600, color: '#E8F4FF' }}>{e.title}</span>
                        <span style={s.badge}>{e.category}</span>
                        <span style={{ ...s.badge, color: e.status === 'live' ? '#68D391' : 'rgba(232,244,255,0.3)', borderColor: e.status === 'live' ? 'rgba(104,211,145,0.3)' : 'rgba(240,246,255,0.1)' }}>{e.status}</span>
                      </div>
                      <p style={{ fontSize: 11, color: 'rgba(232,244,255,0.4)', margin: 0 }}>{e.description?.slice(0, 80)}</p>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}><button onClick={() => editExperiment(e)} style={s.editBtn}>EDIT</button><button onClick={() => deleteExperiment(e.id)} style={s.deleteBtn}>DEL</button></div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── CONTENT ── */}
        {activeTab === 'content' && (
          <div>
            <h1 style={s.pageTitle}>Content Sections</h1>
            <p style={s.muted}>Manage content sections via the database or navigate to individual pages.</p>
            <div style={s.card}>
              <h2 style={s.cardTitle}>// site_pages</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {['/homepage', '/about', '/developer-journey', '/projects', '/experiments', '/mistakes-lessons', '/future-vision', '/contact'].map(path => (
                  <Link key={path} href={path} style={{ fontSize: 12, color: 'rgba(0,180,255,0.7)', textDecoration: 'none', padding: '6px 0', borderBottom: '1px solid rgba(0,180,255,0.06)' }}>→ {path}</Link>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── LANGUAGES ── */}
        {activeTab === 'languages' && (
          <div>
            <h1 style={s.pageTitle}>Language Translations</h1>
            <p style={{ fontSize: 12, color: 'rgba(232,244,255,0.4)', marginBottom: 24, lineHeight: 1.7 }}>View translation keys for each supported language. Edit the JSON files directly to update translations.</p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
              {LANG_CODES.map(code => (
                <button key={code} onClick={() => setActiveLang(code)} style={{ padding: '6px 14px', fontSize: 11, borderRadius: 4, background: activeLang === code ? 'rgba(0,180,255,0.15)' : 'transparent', border: `1px solid ${activeLang === code ? 'rgba(0,180,255,0.4)' : 'rgba(0,180,255,0.1)'}`, color: activeLang === code ? '#00B4FF' : 'rgba(232,244,255,0.5)', cursor: 'pointer', fontFamily: '"JetBrains Mono", monospace' }}>
                  {LANG_LABELS[code]}
                </button>
              ))}
            </div>
            {langLoading ? <p style={s.muted}>Loading translations...</p> : (
              <div style={s.card}>
                <h2 style={s.cardTitle}>// {activeLang}.json — {Object.keys(langTranslations).length} keys</h2>
                <div style={{ maxHeight: 500, overflowY: 'auto' }}>
                  {Object.entries(langTranslations).slice(0, 60).map(([key, value]) => (
                    <div key={key} style={{ display: 'flex', gap: 16, padding: '6px 0', borderBottom: '1px solid rgba(0,180,255,0.04)' }}>
                      <span style={{ fontSize: 10, color: 'rgba(0,180,255,0.5)', minWidth: 200, flexShrink: 0 }}>{key}</span>
                      <span style={{ fontSize: 11, color: 'rgba(232,244,255,0.6)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{String(value)}</span>
                    </div>
                  ))}
                  {Object.keys(langTranslations).length > 60 && <p style={{ ...s.muted, marginTop: 12 }}>...and {Object.keys(langTranslations).length - 60} more keys</p>}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── BACKUPS ── */}
        {activeTab === 'backups' && (
          <div>
            <div style={{ marginBottom: 28 }}>
              <div style={{ fontSize: 9, letterSpacing: '0.25em', color: 'rgba(0,180,255,0.45)', marginBottom: 8 }}>ADMIN · DATA PROTECTION</div>
              <h1 style={{ ...s.pageTitle, marginBottom: 4 }}>Data Backups</h1>
              <p style={{ fontSize: 11, color: 'rgba(240,246,255,0.3)' }}>Create and manage snapshots of your important content data.</p>
            </div>
            <div style={s.card}>
              <h2 style={s.cardTitle}>// create_backup</h2>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                {['projects', 'journey_milestones', 'experiments', 'content_sections'].map(tableName => (
                  <button key={tableName} onClick={() => createBackup(tableName)} disabled={backupLoading} style={{ ...s.addBtn, opacity: backupLoading ? 0.5 : 1, cursor: backupLoading ? 'not-allowed' : 'pointer' }}>
                    {backupLoading ? '⟳ Creating...' : `◫ Backup ${tableName}`}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ ...s.card, marginTop: 20 }}>
              <h2 style={s.cardTitle}>// backup_history</h2>
              {backups.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '32px 0' }}><div style={{ fontSize: 28, marginBottom: 8, opacity: 0.3 }}>◫</div><p style={s.muted}>No backups yet.</p></div>
              ) : (
                <div style={{ display: 'grid', gap: 10 }}>
                  {backups.map(backup => (
                    <div key={backup.id} style={s.listItem}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                          <span style={{ fontSize: 13, fontWeight: 600, color: '#E8F4FF' }}>{backup.table_name}</span>
                          <span style={s.badge}>{backup.backup_type}</span>
                          <span style={{ ...s.badge, color: '#68D391', borderColor: 'rgba(104,211,145,0.3)' }}>{backup.row_count} rows</span>
                        </div>
                        <div style={{ fontSize: 10, color: 'rgba(232,244,255,0.25)' }}>{new Date(backup.created_at).toLocaleString()}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── ERROR LOGS ── */}
        {activeTab === 'errors' && (
          <div>
            <div style={{ marginBottom: 28 }}>
              <div style={{ fontSize: 9, letterSpacing: '0.25em', color: 'rgba(0,180,255,0.45)', marginBottom: 8 }}>ADMIN · MONITORING</div>
              <h1 style={{ ...s.pageTitle, marginBottom: 4 }}>Error Logs</h1>
              <p style={{ fontSize: 11, color: 'rgba(240,246,255,0.3)' }}>Runtime errors captured from the platform.</p>
            </div>
            <div style={s.card}>
              <h2 style={s.cardTitle}>// error_log_entries</h2>
              {errorLogs.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '32px 0' }}><div style={{ fontSize: 28, marginBottom: 8, opacity: 0.3 }}>✓</div><p style={s.muted}>No errors logged. Platform is running cleanly.</p></div>
              ) : (
                <div style={{ display: 'grid', gap: 10 }}>
                  {errorLogs.map(log => (
                    <div key={log.id} style={{ ...s.listItem, borderColor: log.resolved ? 'rgba(0,180,255,0.06)' : 'rgba(255,80,80,0.15)', opacity: log.resolved ? 0.5 : 1 }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                          <span style={{ fontSize: 12, fontWeight: 600, color: log.resolved ? 'rgba(232,244,255,0.4)' : '#FF6060' }}>{log.error_message?.slice(0, 80)}</span>
                          {log.resolved && <span style={{ ...s.badge, color: '#68D391', borderColor: 'rgba(104,211,145,0.3)' }}>RESOLVED</span>}
                        </div>
                        <div style={{ fontSize: 10, color: 'rgba(232,244,255,0.3)' }}>{log.page} · {new Date(log.created_at).toLocaleString()}</div>
                      </div>
                      {!log.resolved && <button onClick={() => markErrorResolved(log.id)} style={{ ...s.editBtn, color: 'rgba(104,211,145,0.7)', borderColor: 'rgba(104,211,145,0.2)' }}>RESOLVE</button>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── DEPLOYMENT ── */}
        {activeTab === 'deployment' && (
          <div>
            <div style={{ marginBottom: 28 }}>
              <div style={{ fontSize: 9, letterSpacing: '0.25em', color: 'rgba(0,180,255,0.45)', marginBottom: 8 }}>ADMIN · DEPLOYMENT</div>
              <h1 style={{ ...s.pageTitle, marginBottom: 4 }}>Deployment Documentation</h1>
              <p style={{ fontSize: 11, color: 'rgba(240,246,255,0.3)' }}>Environment setup, migrations, domain configuration, and rollback procedures.</p>
            </div>
            <div style={s.card}>
              <h2 style={s.cardTitle}>// environment_variables</h2>
              <div style={{ display: 'grid', gap: 10 }}>
                {[
                  { key: 'NEXT_PUBLIC_SUPABASE_URL', desc: 'Supabase project URL', required: true },
                  { key: 'NEXT_PUBLIC_SUPABASE_ANON_KEY', desc: 'Supabase anonymous key', required: true },
                  { key: 'NEXT_PUBLIC_SITE_URL', desc: 'Production URL for OAuth redirects', required: true },
                  { key: 'OPENAI_API_KEY', desc: 'OpenAI API key for AI assistant', required: false },
                  { key: 'ANTHROPIC_API_KEY', desc: 'Anthropic Claude API key', required: false },
                  { key: 'GEMINI_API_KEY', desc: 'Google Gemini API key', required: false },
                  { key: 'PERPLEXITY_API_KEY', desc: 'Perplexity API key for live search', required: false },
                  { key: 'NEXT_PUBLIC_GA_MEASUREMENT_ID', desc: 'Google Analytics 4 ID', required: false },
                ].map(env => (
                  <div key={env.key} style={{ background: 'rgba(0,180,255,0.03)', border: '1px solid rgba(0,180,255,0.08)', borderRadius: 6, padding: '10px 14px', display: 'flex', gap: 16, alignItems: 'center' }}>
                    <code style={{ fontSize: 11, color: '#00D4FF', fontFamily: '"JetBrains Mono", monospace', minWidth: 280 }}>{env.key}</code>
                    <span style={{ fontSize: 11, color: 'rgba(240,246,255,0.4)', flex: 1 }}>{env.desc}</span>
                    <span style={{ ...s.badge, color: env.required ? '#FF6060' : 'rgba(240,246,255,0.3)', borderColor: env.required ? 'rgba(255,96,96,0.3)' : 'rgba(240,246,255,0.1)' }}>{env.required ? 'REQUIRED' : 'OPTIONAL'}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── MONITORING ── */}
        {activeTab === 'monitoring' && (
          <div>
            <div style={{ marginBottom: 28 }}>
              <div style={{ fontSize: 9, letterSpacing: '0.25em', color: 'rgba(0,180,255,0.45)', marginBottom: 8 }}>ADMIN · MONITORING</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 4 }}>
                <h1 style={{ ...s.pageTitle, marginBottom: 0 }}>System Monitoring</h1>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: monitoringLoading ? '#FFB800' : '#68D391', boxShadow: monitoringLoading ? '0 0 6px #FFB800' : '0 0 6px #68D391' }} />
                  <span style={{ fontSize: 9, letterSpacing: '0.15em', color: monitoringLoading ? '#FFB800' : '#68D391' }}>{monitoringLoading ? 'CHECKING...' : 'LIVE'}</span>
                </div>
              </div>
              <p style={{ fontSize: 11, color: 'rgba(240,246,255,0.3)' }}>Real-time metrics · Auto-refresh every 30s{monitoringData?.lastChecked && <span style={{ marginLeft: 12, color: 'rgba(0,180,255,0.35)' }}>Last checked: {monitoringData.lastChecked}</span>}</p>
            </div>
            {!monitoringData && monitoringLoading ? (
              <div style={{ textAlign: 'center', padding: '60px 0' }}><div style={{ fontSize: 28, marginBottom: 12, opacity: 0.3 }}>◐</div><p style={s.muted}>Loading monitoring data...</p></div>
            ) : monitoringData ? (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 20 }}>
                  {[
                    { label: 'UPTIME', value: `${monitoringData.uptime}%`, sub: 'All services', color: monitoringData.uptime >= 99 ? '#68D391' : monitoringData.uptime >= 95 ? '#FFB800' : '#FF4040', icon: '◐' },
                    { label: 'ERROR RATE', value: `${monitoringData.errorRate}%`, sub: `${monitoringData.totalRequests} total events`, color: monitoringData.errorRate === 0 ? '#68D391' : monitoringData.errorRate < 5 ? '#FFB800' : '#FF4040', icon: '⚠' },
                    { label: 'TOTAL EVENTS', value: monitoringData.totalRequests.toLocaleString(), sub: `${monitoringData.successfulRequests} successful`, color: '#00B4FF', icon: '◉' },
                    { label: 'SUPABASE', value: monitoringData.supabaseHealth.every(sv => sv.status === 'healthy') ? 'HEALTHY' : 'DEGRADED', sub: `${monitoringData.supabaseHealth.filter(sv => sv.status === 'healthy').length}/${monitoringData.supabaseHealth.length} up`, color: monitoringData.supabaseHealth.every(sv => sv.status === 'healthy') ? '#68D391' : '#FFB800', icon: '◈' },
                  ].map(kpi => (
                    <div key={kpi.label} style={{ background: 'rgba(8,12,24,0.8)', border: '1px solid rgba(0,180,255,0.1)', borderRadius: 10, padding: '18px 20px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                        <span style={{ fontSize: 12, color: kpi.color }}>{kpi.icon}</span>
                        <span style={{ fontSize: 9, letterSpacing: '0.2em', color: 'rgba(240,246,255,0.35)' }}>{kpi.label}</span>
                      </div>
                      <div style={{ fontSize: 22, fontWeight: 700, color: kpi.color, marginBottom: 4, lineHeight: 1 }}>{kpi.value}</div>
                      <div style={{ fontSize: 9, color: 'rgba(240,246,255,0.25)', letterSpacing: '0.1em' }}>{kpi.sub}</div>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                  <div style={s.card}>
                    <h2 style={s.cardTitle}>// supabase_health</h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {monitoringData.supabaseHealth.map(svc => {
                        const statusColor = svc.status === 'healthy' ? '#68D391' : svc.status === 'degraded' ? '#FFB800' : '#FF4040';
                        return (
                          <div key={svc.service} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: 'rgba(0,180,255,0.03)', border: '1px solid rgba(0,180,255,0.07)', borderRadius: 6 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <div style={{ width: 6, height: 6, borderRadius: '50%', background: statusColor }} />
                              <span style={{ fontSize: 11, color: 'rgba(240,246,255,0.65)' }}>{svc.service}</span>
                            </div>
                            <span style={{ fontSize: 10, color: statusColor }}>{svc.latencyMs >= 0 ? `${svc.latencyMs}ms` : 'N/A'}</span>
                          </div>
                        );
                      })}
                    </div>
                    <button onClick={runMonitoringCheck} disabled={monitoringLoading} style={{ ...s.addBtn, marginTop: 12, fontSize: 10, padding: '5px 12px' }}>↻ REFRESH</button>
                  </div>
                  <div style={s.card}>
                    <h2 style={s.cardTitle}>// api_response_times</h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {monitoringData.apiResponseTimes.map(api => {
                        const statusColor = api.status === 'ok' ? '#68D391' : api.status === 'slow' ? '#FFB800' : '#FF4040';
                        return (
                          <div key={api.endpoint} style={{ padding: '8px 12px', background: 'rgba(0,180,255,0.03)', border: '1px solid rgba(0,180,255,0.07)', borderRadius: 6 }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                              <span style={{ fontSize: 10, color: 'rgba(240,246,255,0.65)' }}>{api.endpoint}</span>
                              <span style={{ fontSize: 11, color: statusColor, fontWeight: 600 }}>{api.ms >= 0 ? `${api.ms}ms` : 'ERR'}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '60px 0' }}><p style={s.muted}>No monitoring data.</p><button onClick={runMonitoringCheck} style={{ ...s.addBtn, marginTop: 12 }}>RUN CHECK</button></div>
            )}
          </div>
        )}

        {/* ── HEALTH CHECKS ── */}
        {activeTab === 'health' && (
          <div>
            <div style={{ marginBottom: 28 }}>
              <div style={{ fontSize: 9, letterSpacing: '0.25em', color: 'rgba(0,180,255,0.45)', marginBottom: 8 }}>ADMIN · HEALTH CHECKS</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 4 }}>
                <h1 style={{ ...s.pageTitle, marginBottom: 0 }}>Automated Health Checks</h1>
                {healthRunning && <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><div style={{ width: 6, height: 6, borderRadius: '50%', background: '#FFB800', animation: 'pulse 1s infinite' }} /><span style={{ fontSize: 9, color: '#FFB800' }}>RUNNING...</span></div>}
              </div>
              <p style={{ fontSize: 11, color: 'rgba(240,246,255,0.3)' }}>Smoke tests for all routes, APIs, and Supabase{healthData.lastRun && <span style={{ marginLeft: 12, color: 'rgba(0,180,255,0.4)' }}>Last run: {healthData.lastRun}{healthData.runDurationMs !== null && ` · ${healthData.runDurationMs}ms`}</span>}</p>
            </div>
            <div style={{ display: 'flex', gap: 12, marginBottom: 24, alignItems: 'center' }}>
              <button onClick={runHealthChecks} disabled={healthRunning} style={{ ...s.addBtn, opacity: healthRunning ? 0.5 : 1 }}>{healthRunning ? '◐ RUNNING...' : '▶ RUN ALL TESTS'}</button>
              <button onClick={toggleHealthAutoRun} style={{ ...s.addBtn, background: healthAutoRun ? 'rgba(104,211,145,0.1)' : 'transparent', color: healthAutoRun ? '#68D391' : 'rgba(0,180,255,0.5)' }}>{healthAutoRun ? '⏸ AUTO: ON' : '⟳ AUTO-RUN OFF'}</button>
              {healthData.tests.length > 0 && (
                <div style={{ marginLeft: 'auto', display: 'flex', gap: 16 }}>
                  {[{ label: 'PASS', count: healthData.summary.passed, color: '#68D391' }, { label: 'WARN', count: healthData.summary.warned, color: '#FFB800' }, { label: 'FAIL', count: healthData.summary.failed, color: '#FF4040' }].map(st => (
                    <div key={st.label} style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 18, fontWeight: 700, color: st.color }}>{st.count}</div>
                      <div style={{ fontSize: 8, letterSpacing: '0.2em', color: 'rgba(240,246,255,0.25)' }}>{st.label}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {healthData.tests.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '80px 0' }}>
                <div style={{ fontSize: 36, marginBottom: 16, opacity: 0.2 }}>✦</div>
                <p style={s.muted}>No tests run yet.</p>
                <button onClick={runHealthChecks} style={{ ...s.addBtn, marginTop: 16 }}>▶ RUN ALL TESTS</button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                {(['route', 'api', 'supabase'] as const).map(category => (
                  <div key={category} style={s.card}>
                    <h2 style={s.cardTitle}>// smoke_tests · {category}_checks ({healthData.tests.filter(t => t.category === category).length})</h2>
                    <div style={{ display: 'grid', gap: 8 }}>
                      {healthData.tests.filter(t => t.category === category).map(test => (
                        <HealthTestRow key={test.id} test={test} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}

interface HealthTestRowProps {
  test: {
    id: string; category: 'route' | 'api' | 'supabase'; name: string; url: string;
    status: 'pass' | 'fail' | 'warn' | 'pending' | 'running';
    responseMs: number | null; statusCode: number | null; message: string;
  };
}

function HealthTestRow({ test }: HealthTestRowProps) {
  const statusColor = test.status === 'pass' ? '#68D391' : test.status === 'warn' ? '#FFB800' : test.status === 'fail' ? '#FF4040' : test.status === 'running' ? '#00B4FF' : 'rgba(240,246,255,0.3)';
  const statusIcon = test.status === 'pass' ? '✓' : test.status === 'warn' ? '⚠' : test.status === 'fail' ? '✗' : test.status === 'running' ? '◐' : '○';
  const categoryColor = test.category === 'route' ? '#A78BFA' : test.category === 'api' ? '#00B4FF' : '#68D391';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', background: test.status === 'fail' ? 'rgba(255,64,64,0.04)' : 'rgba(0,180,255,0.02)', border: `1px solid ${test.status === 'fail' ? 'rgba(255,64,64,0.15)' : 'rgba(0,180,255,0.07)'}`, borderRadius: 6 }}>
      <div style={{ width: 22, height: 22, borderRadius: '50%', background: `${statusColor}18`, border: `1px solid ${statusColor}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <span style={{ fontSize: 10, color: statusColor }}>{statusIcon}</span>
      </div>
      <span style={{ fontSize: 8, letterSpacing: '0.15em', padding: '2px 5px', borderRadius: 2, border: `1px solid ${categoryColor}33`, color: categoryColor, flexShrink: 0, minWidth: 52, textAlign: 'center' as const }}>{test.category.toUpperCase()}</span>
      <span style={{ fontSize: 12, color: 'rgba(240,246,255,0.8)', fontWeight: 500, minWidth: 160, flexShrink: 0 }}>{test.name}</span>
      <span style={{ fontSize: 10, color: 'rgba(240,246,255,0.3)', fontFamily: '"JetBrains Mono", monospace', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' as const }}>{test.url}</span>
      {test.responseMs !== null && <span style={{ fontSize: 11, color: test.responseMs < 500 ? '#68D391' : test.responseMs < 2000 ? '#FFB800' : '#FF4040', fontFamily: '"JetBrains Mono", monospace', flexShrink: 0, minWidth: 60, textAlign: 'right' as const }}>{test.responseMs}ms</span>}
      {test.statusCode !== null && <span style={{ fontSize: 10, color: test.statusCode < 400 ? 'rgba(104,211,145,0.6)' : 'rgba(255,64,64,0.7)', fontFamily: '"JetBrains Mono", monospace', flexShrink: 0, minWidth: 36, textAlign: 'center' as const }}>{test.statusCode}</span>}
      <span style={{ fontSize: 10, color: statusColor, flexShrink: 0, maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' as const, textAlign: 'right' as const }}>{test.message}</span>
    </div>
  );
}

const styles = {
  pageTitle: { fontSize: 20, fontWeight: 700, color: '#E8F4FF', marginBottom: 24, letterSpacing: '0.05em' } as React.CSSProperties,
  card: { background: '#0A0A0A', border: '1px solid rgba(0,180,255,0.1)', borderRadius: 8, padding: 24 } as React.CSSProperties,
  cardTitle: { fontSize: 12, color: 'rgba(0,180,255,0.6)', letterSpacing: '0.1em', marginBottom: 16 } as React.CSSProperties,
  muted: { fontSize: 12, color: 'rgba(232,244,255,0.3)', fontStyle: 'italic' } as React.CSSProperties,
  addBtn: { background: 'rgba(0,180,255,0.1)', border: '1px solid rgba(0,180,255,0.3)', color: '#00B4FF', fontSize: 11, letterSpacing: '0.15em', padding: '8px 16px', borderRadius: 4, cursor: 'pointer', fontFamily: '"JetBrains Mono", monospace' } as React.CSSProperties,
  formCard: { background: '#0A0A0A', border: '1px solid rgba(0,180,255,0.15)', borderRadius: 8, padding: 24, marginBottom: 24 } as React.CSSProperties,
  formTitle: { fontSize: 12, color: 'rgba(0,180,255,0.6)', letterSpacing: '0.1em', marginBottom: 20 } as React.CSSProperties,
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 } as React.CSSProperties,
  label: { display: 'block', fontSize: 10, letterSpacing: '0.2em', color: 'rgba(0,180,255,0.5)', marginBottom: 6 } as React.CSSProperties,
  input: { width: '100%', background: 'rgba(0,180,255,0.04)', border: '1px solid rgba(0,180,255,0.12)', borderRadius: 4, padding: '8px 12px', color: '#E8F4FF', fontFamily: '"JetBrains Mono", monospace', fontSize: 12, outline: 'none' } as React.CSSProperties,
  saveBtn: { background: 'rgba(0,180,255,0.15)', border: '1px solid rgba(0,180,255,0.3)', color: '#00B4FF', fontSize: 11, letterSpacing: '0.15em', padding: '8px 20px', borderRadius: 4, cursor: 'pointer', fontFamily: '"JetBrains Mono", monospace' } as React.CSSProperties,
  cancelBtn: { background: 'transparent', border: '1px solid rgba(232,244,255,0.1)', color: 'rgba(232,244,255,0.4)', fontSize: 11, letterSpacing: '0.15em', padding: '8px 20px', borderRadius: 4, cursor: 'pointer', fontFamily: '"JetBrains Mono", monospace' } as React.CSSProperties,
  listItem: { background: '#0A0A0A', border: '1px solid rgba(0,180,255,0.08)', borderRadius: 6, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 16 } as React.CSSProperties,
  badge: { fontSize: 9, letterSpacing: '0.15em', padding: '2px 6px', borderRadius: 2, border: '1px solid rgba(0,180,255,0.2)', color: 'rgba(0,180,255,0.7)' } as React.CSSProperties,
  tag: { fontSize: 9, padding: '2px 6px', background: 'rgba(0,180,255,0.06)', border: '1px solid rgba(0,180,255,0.1)', borderRadius: 2, color: 'rgba(0,180,255,0.6)' } as React.CSSProperties,
  editBtn: { background: 'transparent', border: '1px solid rgba(0,180,255,0.2)', color: 'rgba(0,180,255,0.6)', fontSize: 10, letterSpacing: '0.1em', padding: '4px 10px', borderRadius: 3, cursor: 'pointer', fontFamily: '"JetBrains Mono", monospace' } as React.CSSProperties,
  deleteBtn: { background: 'transparent', border: '1px solid rgba(255,80,80,0.2)', color: 'rgba(255,80,80,0.6)', fontSize: 10, letterSpacing: '0.1em', padding: '4px 10px', borderRadius: 3, cursor: 'pointer', fontFamily: '"JetBrains Mono", monospace' } as React.CSSProperties,
};
