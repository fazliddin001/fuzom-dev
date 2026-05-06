'use client';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useChat } from '@/lib/hooks/useChat';
import { useLanguage } from '@/contexts/LanguageContext';


// ── Site Map ──────────────────────────────────────────────────────────────────
const SITE_MAP = [
  { name: 'Home', route: '/homepage', description: 'Terminal boot sequence, hero section, interactive developer environment', keywords: ['home', 'start', 'intro', 'main', 'welcome'] },
  { name: 'About', route: '/about', description: "Fazliddin's identity, developer mindset, personal story, strengths and direction", keywords: ['about', 'who', 'identity', 'story', 'background', 'person'] },
  { name: 'Developer Journey', route: '/developer-journey', description: 'Interactive timeline from 2023 to present, phases of growth, turning points, lessons at each stage', keywords: ['journey', 'timeline', 'history', 'learning', 'growth', 'started', 'began', 'path'] },
  { name: 'Mistakes & Lessons', route: '/mistakes-lessons', description: 'Honest mistakes during learning, what changed after each mistake, clear growth story', keywords: ['mistakes', 'lessons', 'errors', 'learned', 'failures', 'wrong', 'improved'] },
  { name: 'Projects', route: '/projects', description: '12+ projects with tech stacks, animated cards, project detail pages, technical explanations', keywords: ['projects', 'built', 'work', 'portfolio', 'apps', 'applications', 'code'] },
  { name: 'Experiments Lab', route: '/experiments', description: '30+ coding experiments — canvas animations, CSS effects, JavaScript demos, visual prototypes', keywords: ['experiments', 'lab', 'demos', 'animations', 'canvas', 'effects', 'visual', 'creative'] },
  { name: 'Skill Map', route: '/skill-map', description: 'Interactive SVG node graph of technical skills — HTML, CSS, JavaScript, React, Next.js, AI Integration, Supabase, and more with detailed breakdowns', keywords: ['skills', 'skill map', 'abilities', 'technologies', 'tech stack', 'competencies', 'html', 'css', 'react', 'nextjs'] },
  { name: 'Future Vision', route: '/future-vision', description: 'What Fazliddin wants to build next, ideas for growth, system thinking, future experiments, interactive skill map', keywords: ['future', 'vision', 'goals', 'plans', 'next', 'direction', 'dream'] },
  { name: 'Thinking Room', route: '/thinking-room', description: "Developer mind space — design philosophy, interface concepts, architecture ideas, AI thoughts, learning reflections", keywords: ['thinking', 'thoughts', 'ideas', 'concepts', 'philosophy', 'design thinking', 'architecture', 'reflections', 'blog'] },
  { name: 'Contact', route: '/contact', description: 'Collaboration, feedback, hiring, questions — ways to reach Fazliddin', keywords: ['contact', 'hire', 'reach', 'email', 'collaborate', 'work together', 'message'] },
];

// ── Internal content search ───────────────────────────────────────────────────
function searchInternalContent(query: string): { section: string; route: string; relevance: number }[] {
  const lower = query.toLowerCase();
  return SITE_MAP
    .map(section => {
      let relevance = 0;
      section.keywords.forEach(kw => { if (lower.includes(kw)) relevance += 2; });
      if (section.description.toLowerCase().includes(lower)) relevance += 1;
      if (section.name.toLowerCase().includes(lower)) relevance += 3;
      return { section: section.name, route: section.route, relevance };
    })
    .filter(r => r.relevance > 0)
    .sort((a, b) => b.relevance - a.relevance);
}

// ── Build system prompt ───────────────────────────────────────────────────────
function buildSystemPrompt(languageLabel: string, languageNative: string, langCode: string, currentSection: string, visitedSections: string[], query: string): string {
  const searchResults = searchInternalContent(query);
  const langInstruction = langCode !== 'en'
    ? `\n\nCRITICAL LANGUAGE RULE: You MUST respond ONLY in ${languageLabel} (${languageNative}). Every word of your response must be in ${languageLabel}. Do NOT use English. Do NOT mix languages. If you cannot respond in ${languageLabel}, say so in ${languageLabel}.`
    : '';

  const contextInstruction = `\n\nCURRENT PAGE: User is viewing "${SITE_MAP.find(s => s.route === currentSection)?.name || 'Homepage'}" (${currentSection}). Recently visited: ${visitedSections.slice(-3).join(' → ')}.`;

  const internalSearchContext = searchResults.length > 0
    ? `\n\nINTERNAL SEARCH RESULTS for "${query}": ${searchResults.slice(0, 3).map(r => `${r.section} (${r.route})`).join(', ')}. Reference these sections in your response. If the user asks about content not in these sections, say clearly that this content is not available on the platform rather than making up information.`
    : `\n\nNO INTERNAL SEARCH RESULTS for "${query}". If the user asks about platform content, guide them to the most relevant section. Do not hallucinate content that doesn't exist on the platform.`;

  return `You are the AI brain of Fazliddin's developer platform — an intelligent guide, navigator, and explainer.

ABOUT FAZLIDDIN:
- Self-taught developer who started programming in September 2023 (2.5 years of learning)
- From Tashkent, Uzbekistan. Currently open to professional opportunities.
- Journey: HTML/CSS (Sep 2023) → JavaScript (Mar 2024) → React (Jun 2024) → Full-stack Next.js (Sep 2024) → AI-powered systems (Jan 2025)
- Skills: HTML, CSS, JavaScript, TypeScript, React, Next.js, Node.js, Supabase, OpenAI integrations, Canvas API, animations, UI/UX
- Built 12+ projects, 30+ coding experiments
- Passionate about creative UI, animations, and AI integrations
- Strongest project: This developer platform itself — a multilingual, AI-powered interactive portfolio
- Key mistakes: Skipped fundamentals, didn't use Git early, got stuck in tutorial hell, perfectionism paralysis
- Philosophy: Build, break, learn. Fundamentals over frameworks. Ship ugly, iterate fast.
- Future goals: Build AI-powered developer tools, contribute to open source, land first professional role

PLATFORM SECTIONS:
${SITE_MAP.map(s => `- ${s.name} (${s.route}): ${s.description}`).join('\n')}

CONTENT AVAILABILITY RULE:
- Only reference content that exists in the platform sections listed above
- If asked about something not covered, say clearly: "This specific information isn't available on the platform, but you can find [related section] at [route]"
- Never hallucinate projects, experiments, or facts not described above

NAVIGATION COMMANDS:
When the user asks to see or navigate to a section, include a JSON navigation command at the END of your response:
[NAV:{"action":"navigate","route":"/route-here"}]

RESPONSE STYLE:
- Be conversational, concise, and structured — use short paragraphs, not walls of text
- Keep responses under 200 words unless asked for detail
- Reflect Fazliddin's developer personality: honest, curious, growth-focused${langInstruction}${contextInstruction}${internalSearchContext}`;
}

// ── Guided Tour Steps ─────────────────────────────────────────────────────────
const TOUR_STEPS = [
  { step: 1, title: 'Introduction', route: '/homepage', narration: "Welcome to Fazliddin's developer platform! The home section sets the tone — notice the interactive hero, floating code panels, and the terminal aesthetic." },
  { step: 2, title: 'Developer Journey', route: '/developer-journey', narration: "Fazliddin started coding in September 2023 with zero experience. This interactive timeline shows every phase of growth — from HTML basics to building AI-powered systems." },
  { step: 3, title: 'Key Projects', route: '/projects', narration: "12+ projects built over 2.5 years. From simple weather apps to full-stack platforms. Each project represents a new skill unlocked." },
  { step: 4, title: 'Experiments Lab', route: '/experiments', narration: "30+ coding experiments — canvas animations, physics simulations, visual effects, interactive demos. Click any experiment to activate it." },
  { step: 5, title: 'Skill Map', route: '/skill-map', narration: "An interactive node graph showing all technical skills — click any node to explore what Fazliddin knows, how he's used it, and where he's still growing." },
  { step: 6, title: 'Mistakes & Lessons', route: '/mistakes-lessons', narration: "Honest reflection on the learning journey. Every mistake listed here shaped Fazliddin\'s thinking. This section shows growth through failure." },
  { step: 7, title: 'Thinking Room', route: '/thinking-room', narration: "Not a blog — a developer's mind space. Design philosophy, architecture ideas, AI thoughts, and learning reflections." },
  { step: 8, title: 'Future Vision', route: '/future-vision', narration: "Where is this journey heading? Future plans, product ideas, and the next experiments." },
];

// ── Smart Suggestions ─────────────────────────────────────────────────────────
function getSmartSuggestions(lastMessage: string, currentSection: string): string[] {
  const lower = lastMessage.toLowerCase();
  if (lower.includes('project')) return ['Show related experiments →', 'View Developer Journey →', 'Contact for collaboration →'];
  if (lower.includes('experiment')) return ['Show related projects →', 'Open Experiments Lab →', 'What skills did he use? →'];
  if (lower.includes('mistake') || lower.includes('lesson')) return ['Show his journey →', 'What projects came after? →', 'Open Future Vision →'];
  if (lower.includes('skill') || lower.includes('technolog')) return ['Open Skill Map →', 'Show Experiments Lab →', 'View Developer Journey →'];
  if (lower.includes('future') || lower.includes('plan')) return ['Open Skill Map →', 'Show current projects →', 'Contact Fazliddin →'];
  if (lower.includes('journey') || lower.includes('learn')) return ['Show his projects →', 'View Mistakes & Lessons →', 'Open Thinking Room →'];
  if (lower.includes('hire') || lower.includes('contact') || lower.includes('work')) return ['View Projects →', 'Open Contact page →', 'See Developer Journey →'];
  if (lower.includes('think') || lower.includes('idea') || lower.includes('concept')) return ['Open Thinking Room →', 'View Skill Map →', 'Show Future Vision →'];
  if (currentSection === '/experiments') return ['Show related projects →', 'View Developer Journey →', 'Ask about a specific experiment →'];
  if (currentSection === '/projects') return ['Show Experiments Lab →', 'View Developer Journey →', 'Contact for collaboration →'];
  if (currentSection === '/about') return ['Show his projects →', 'View Developer Journey →', 'Start Guided Tour →'];
  if (currentSection === '/mistakes-lessons') return ['Show Developer Journey →', 'View related projects →', 'Open Future Vision →'];
  if (currentSection === '/developer-journey') return ['Show Projects →', 'View Mistakes & Lessons →', 'Open Experiments Lab →'];
  if (currentSection === '/future-vision') return ['View Skill Map →', 'Show current projects →', 'Contact Fazliddin →'];
  if (currentSection === '/skill-map') return ['Show related projects →', 'View Developer Journey →', 'Open Thinking Room →'];
  if (currentSection === '/thinking-room') return ['Open Skill Map →', 'View Future Vision →', 'Show Developer Journey →'];
  return ['Explore Projects →', 'View Skill Map →', 'Start Guided Tour →'];
}

// ── Parse navigation command ──────────────────────────────────────────────────
function parseNavCommand(text: string): { cleanText: string; route?: string } {
  const match = text.match(/\[NAV:(\{[^}]+\})\]/);
  if (match) {
    try {
      const cmd = JSON.parse(match[1]);
      return { cleanText: text.replace(match[0], '').trim(), route: cmd.route };
    } catch { /* ignore */ }
  }
  return { cleanText: text };
}

function detectNeedsRealTime(query: string): boolean {
  const kw = ['latest', 'current', 'today', 'now', 'recent', 'news', 'trending', '2024', '2025', '2026', 'price', 'stock', 'weather', 'live'];
  return kw.some(k => query.toLowerCase().includes(k));
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
  provider?: 'openai' | 'perplexity';
  navigatedTo?: string;
  suggestions?: string[];
  searchResults?: { section: string; route: string }[];
  isError?: boolean;
  canRetry?: boolean;
}

interface AIAssistantProps {
  currentSection?: string;
}

// ── Test Mode ─────────────────────────────────────────────────────────────────
interface TestResult {
  id: string;
  label: string;
  status: 'idle' | 'running' | 'pass' | 'fail';
  detail: string;
  duration?: number;
}

const TEST_CASES = [
  { id: 'basic', label: 'Basic Response', message: 'Say "Hello from OpenAI" and nothing else.' },
  { id: 'streaming', label: 'Streaming Render', message: 'Count from 1 to 5, one number per line.' },
  { id: 'error', label: 'Error Handling', message: '__FORCE_ERROR__' },
  { id: 'language', label: 'Language Instruction', message: 'Reply only with the word "OK".' },
];

function AITestPanel({ onClose }: { onClose: () => void }) {
  const [results, setResults] = useState<TestResult[]>(
    TEST_CASES.map(tc => ({ id: tc.id, label: tc.label, status: 'idle', detail: '' }))
  );
  const [running, setRunning] = useState(false);
  const [log, setLog] = useState<string[]>([]);

  const addLog = (msg: string) => setLog(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);

  const updateResult = (id: string, patch: Partial<TestResult>) =>
    setResults(prev => prev.map(r => r.id === id ? { ...r, ...patch } : r));

  const runTests = async () => {
    setRunning(true);
    setLog([]);
    setResults(TEST_CASES.map(tc => ({ id: tc.id, label: tc.label, status: 'idle', detail: '' })));

    for (const tc of TEST_CASES) {
      updateResult(tc.id, { status: 'running', detail: 'Running…' });
      addLog(`▶ Starting: ${tc.label}`);
      const start = Date.now();

      if (tc.id === 'error') {
        // Test error handling: send a bad provider name to trigger a failure
        try {
          const res = await fetch('/api/ai/chat-completion', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              provider: 'INVALID_PROVIDER_TEST',
              model: 'gpt-5',
              messages: [{ role: 'user', content: 'test' }],
              stream: false,
            }),
          });
          const data = await res.json();
          const duration = Date.now() - start;
          if (data.error) {
            updateResult(tc.id, { status: 'pass', detail: `Error caught: "${data.error}"`, duration });
            addLog(`✓ Error handling works — API returned error object correctly (${duration}ms)`);
          } else {
            updateResult(tc.id, { status: 'fail', detail: 'Expected an error response but got success', duration });
            addLog(`✗ Error handling test failed — no error returned`);
          }
        } catch (e) {
          const duration = Date.now() - start;
          updateResult(tc.id, { status: 'pass', detail: `Network error caught: ${(e as Error).message}`, duration });
          addLog(`✓ Error caught at network level (${duration}ms)`);
        }
        continue;
      }

      if (tc.id === 'streaming') {
        // Test streaming: verify SSE chunks arrive and accumulate
        try {
          const res = await fetch('/api/ai/chat-completion', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              provider: 'OPEN_AI',
              model: 'gpt-4o',
              messages: [{ role: 'user', content: tc.message }],
              stream: true,
              parameters: { max_completion_tokens: 100 },
            }),
          });

          if (!res.ok || !res.body) {
            const duration = Date.now() - start;
            updateResult(tc.id, { status: 'fail', detail: `HTTP ${res.status} — no stream body`, duration });
            addLog(`✗ Streaming failed: HTTP ${res.status}`);
            continue;
          }

          const reader = res.body.getReader();
          const decoder = new TextDecoder();
          let chunks = 0;
          let accumulated = '';
          let gotStart = false;
          let gotDone = false;

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            const text = decoder.decode(value);
            const lines = text.split('\n').filter(l => l.startsWith('data: '));
            for (const line of lines) {
              try {
                const parsed = JSON.parse(line.slice(6));
                if (parsed.type === 'start') gotStart = true;
                if (parsed.type === 'done') gotDone = true;
                if (parsed.type === 'chunk') {
                  chunks++;
                  const content = parsed.chunk?.choices?.[0]?.delta?.content;
                  if (content) accumulated += content;
                }
              } catch { /* skip malformed */ }
            }
          }

          const duration = Date.now() - start;
          if (gotStart && gotDone && chunks > 0 && accumulated.length > 0) {
            updateResult(tc.id, { status: 'pass', detail: `${chunks} chunks · "${accumulated.trim().slice(0, 60)}"`, duration });
            addLog(`✓ Streaming OK — ${chunks} chunks received, content: "${accumulated.trim().slice(0, 40)}" (${duration}ms)`);
          } else {
            updateResult(tc.id, { status: 'fail', detail: `start=${gotStart} done=${gotDone} chunks=${chunks} content="${accumulated.slice(0, 40)}"`, duration });
            addLog(`✗ Streaming incomplete — start=${gotStart} done=${gotDone} chunks=${chunks}`);
          }
        } catch (e) {
          const duration = Date.now() - start;
          updateResult(tc.id, { status: 'fail', detail: (e as Error).message, duration });
          addLog(`✗ Streaming error: ${(e as Error).message}`);
        }
        continue;
      }

      // Basic response test (non-streaming)
      try {
        const res = await fetch('/api/ai/chat-completion', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            provider: 'OPEN_AI',
            model: 'gpt-4o',
            messages: [{ role: 'user', content: tc.message }],
            stream: false,
            parameters: { max_completion_tokens: 50 },
          }),
        });
        const data = await res.json();
        const duration = Date.now() - start;

        if (data.error) {
          updateResult(tc.id, { status: 'fail', detail: data.error, duration });
          addLog(`✗ ${tc.label} failed: ${data.error}`);
        } else {
          const content = data?.choices?.[0]?.message?.content || '';
          if (content.length > 0) {
            updateResult(tc.id, { status: 'pass', detail: `"${content.trim().slice(0, 80)}"`, duration });
            addLog(`✓ ${tc.label} passed — response: "${content.trim().slice(0, 50)}" (${duration}ms)`);
          } else {
            updateResult(tc.id, { status: 'fail', detail: 'Empty response content', duration });
            addLog(`✗ ${tc.label} failed — empty content`);
          }
        }
      } catch (e) {
        const duration = Date.now() - start;
        updateResult(tc.id, { status: 'fail', detail: (e as Error).message, duration });
        addLog(`✗ ${tc.label} error: ${(e as Error).message}`);
      }
    }

    setRunning(false);
    addLog('── All tests complete ──');
  };

  const passed = results.filter(r => r.status === 'pass').length;
  const failed = results.filter(r => r.status === 'fail').length;
  const total = results.length;

  const statusIcon = (s: TestResult['status']) => {
    if (s === 'idle') return <span style={{ color: 'rgba(240,246,255,0.25)' }}>○</span>;
    if (s === 'running') return <span style={{ color: '#FFB800', animation: 'pulse-dot 1s infinite' }}>◉</span>;
    if (s === 'pass') return <span style={{ color: '#00E676' }}>✓</span>;
    return <span style={{ color: '#FF5252' }}>✗</span>;
  };

  return (
    <div style={{
      position: 'fixed', bottom: 28, right: 28, zIndex: 760,
      width: 'min(440px, calc(100vw - 32px))',
      background: 'rgba(4,6,14,0.99)',
      border: '1px solid rgba(0,180,255,0.22)',
      borderRadius: 16,
      boxShadow: '0 0 60px rgba(0,180,255,0.1), 0 24px 80px rgba(0,0,0,0.8)',
      backdropFilter: 'blur(28px)',
      display: 'flex', flexDirection: 'column',
      maxHeight: 'min(600px, calc(100vh - 80px))',
      overflow: 'hidden',
      fontFamily: '"JetBrains Mono", monospace',
    }}>
      {/* Header */}
      <div style={{ padding: '12px 16px', borderBottom: '1px solid rgba(0,180,255,0.08)', display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
        <div style={{ width: 28, height: 28, borderRadius: 8, background: 'rgba(0,180,255,0.1)', border: '1px solid rgba(0,180,255,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13 }}>⚡</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: '#E8F4FF', letterSpacing: '0.06em' }}>AI ASSISTANT TEST MODE</div>
          <div style={{ fontSize: 9, color: 'rgba(0,180,255,0.5)', letterSpacing: '0.1em', marginTop: 1 }}>
            {running ? 'RUNNING TESTS…' : results.some(r => r.status !== 'idle') ? `${passed}/${total} PASSED${failed > 0 ? ` · ${failed} FAILED` : ''}` : 'READY'}
          </div>
        </div>
        <button onClick={onClose} style={{ width: 24, height: 24, borderRadius: 6, background: 'rgba(240,246,255,0.05)', border: '1px solid rgba(240,246,255,0.08)', color: 'rgba(240,246,255,0.4)', cursor: 'pointer', fontSize: 11, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
      </div>

      {/* Test cases */}
      <div style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 8, flexShrink: 0 }}>
        {results.map(r => (
          <div key={r.id} style={{
            padding: '9px 12px', borderRadius: 8,
            background: r.status === 'pass' ? 'rgba(0,230,118,0.04)' : r.status === 'fail' ? 'rgba(255,82,82,0.05)' : 'rgba(0,180,255,0.03)',
            border: `1px solid ${r.status === 'pass' ? 'rgba(0,230,118,0.18)' : r.status === 'fail' ? 'rgba(255,82,82,0.18)' : 'rgba(0,180,255,0.1)'}`,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 13, width: 16, textAlign: 'center', flexShrink: 0 }}>{statusIcon(r.status)}</span>
              <span style={{ fontSize: 11, color: '#E8F4FF', fontWeight: 500, flex: 1 }}>{r.label}</span>
              {r.duration !== undefined && (
                <span style={{ fontSize: 9, color: 'rgba(0,180,255,0.4)', letterSpacing: '0.06em' }}>{r.duration}ms</span>
              )}
            </div>
            {r.detail && (
              <div style={{ marginTop: 5, marginLeft: 24, fontSize: 9, color: r.status === 'fail' ? 'rgba(255,130,130,0.8)' : 'rgba(200,220,255,0.5)', lineHeight: 1.5, wordBreak: 'break-word' }}>
                {r.detail}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Run button */}
      <div style={{ padding: '0 14px 12px', flexShrink: 0 }}>
        <button
          onClick={runTests}
          disabled={running}
          style={{
            width: '100%', padding: '10px', borderRadius: 8,
            background: running ? 'rgba(0,180,255,0.05)' : 'rgba(0,180,255,0.12)',
            border: `1px solid ${running ? 'rgba(0,180,255,0.1)' : 'rgba(0,180,255,0.3)'}`,
            color: running ? 'rgba(0,180,255,0.4)' : '#00B4FF',
            cursor: running ? 'not-allowed' : 'pointer',
            fontSize: 11, fontFamily: '"JetBrains Mono", monospace',
            fontWeight: 600,
            transition: 'all 0.2s',
          }}
        >
          {running ? '⏳ Running tests…' : '▶ Run All Tests'}
        </button>
      </div>

      {/* Log output */}
      {log.length > 0 && (
        <div style={{
          flex: 1, overflowY: 'auto',
          margin: '0 14px 14px',
          padding: '10px 12px',
          background: 'rgba(0,0,0,0.4)',
          border: '1px solid rgba(0,180,255,0.08)',
          borderRadius: 8,
          fontSize: 9, lineHeight: 1.7,
          color: 'rgba(200,220,255,0.55)',
          letterSpacing: '0.04em',
        }}>
          {log.map((line, i) => (
            <div key={i} style={{
              color: line.includes('✓') ? 'rgba(0,230,118,0.7)' : line.includes('✗') ? 'rgba(255,130,130,0.7)' : line.includes('▶') ? 'rgba(255,184,0,0.7)' : 'rgba(200,220,255,0.45)',
            }}>{line}</div>
          ))}
        </div>
      )}
    </div>
  );
}

const SESSION_KEY = 'ai_welcomed';

export default function AIAssistant({ currentSection }: AIAssistantProps) {
  const { t, language, languageInfo } = useLanguage();
  const router = useRouter();
  const pathname = usePathname();
  const activeSection = currentSection || pathname || '/homepage';

  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentProvider, setCurrentProvider] = useState<'openai' | 'perplexity'>('openai');
  const [mode, setMode] = useState<'chat' | 'tour' | 'interview'>('chat');
  const [tourStep, setTourStep] = useState(0);
  const [visitedSections, setVisitedSections] = useState<string[]>([activeSection]);
  const [hasWelcomed, setHasWelcomed] = useState(false);
  const [lastQuery, setLastQuery] = useState('');
  const [testMode, setTestMode] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setVisitedSections(prev => prev.includes(activeSection) ? prev : [...prev.slice(-4), activeSection]);
  }, [activeSection]);

  const currentSectionInfo = SITE_MAP.find(s => s.route === activeSection);

  const openaiChat = useChat('OPEN_AI', 'gpt-4o', true);
  const perplexityChat = useChat('PERPLEXITY', 'perplexity/sonar-pro', false);

  const getWelcomeMessage = useCallback((): Message => ({
    role: 'assistant',
    content: `👋 Hi! I'm Fazliddin's AI guide.\n\nI know everything about this platform — the projects, the journey, the experiments, and the story behind it all.\n\nCurrently viewing: **${currentSectionInfo?.name || 'Home'}**\n\nAsk me anything, or choose a path:`,
    provider: 'openai',
    suggestions: ["Who is Fazliddin?", "Show me his projects", "Take me on a tour", "What should I explore first?"],
  }), [currentSectionInfo]);

  useEffect(() => {
    if (open && !hasWelcomed) {
      const welcomed = sessionStorage.getItem(SESSION_KEY);
      if (!welcomed) {
        setMessages([getWelcomeMessage()]);
        sessionStorage.setItem(SESSION_KEY, '1');
      } else {
        setMessages([{
          role: 'assistant',
          content: `> System online. Currently viewing **${currentSectionInfo?.name || 'Homepage'}**.\n\nAsk me anything about this platform.`,
          provider: 'openai',
          suggestions: getSmartSuggestions('', activeSection),
        }]);
      }
      setHasWelcomed(true);
    }
  }, [open, hasWelcomed, currentSectionInfo, activeSection, getWelcomeMessage]);

  // Language change notification
  useEffect(() => {
    if (hasWelcomed && open) {
      setMessages([{
        role: 'assistant',
        content: `> Language changed to **${languageInfo.nativeLabel}**. I'll respond in ${languageInfo.label} from now on.`,
        provider: 'openai',
        suggestions: getSmartSuggestions('', activeSection),
      }]);
    }
  }, [language]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, openaiChat.response, perplexityChat.response]);

  useEffect(() => {
    if (open && !minimized) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open, minimized]);

  // Handle OpenAI response completion
  useEffect(() => {
    if (openaiChat.response && !openaiChat.isLoading && currentProvider === 'openai') {
      setMessages(prev => {
        const last = prev[prev.length - 1];
        if (last?.role === 'assistant' && last?.content === '...') {
          const { cleanText, route } = parseNavCommand(openaiChat.response);
          const lastUserMsg = prev.filter(m => m.role === 'user').slice(-1)[0]?.content || '';
          const suggestions = getSmartSuggestions(lastUserMsg, activeSection);
          const newMsg: Message = { role: 'assistant', content: cleanText, provider: 'openai', suggestions };
          if (route) {
            newMsg.navigatedTo = route;
            setTimeout(() => router.push(route), 800);
          }
          return [...prev.slice(0, -1), newMsg];
        }
        return prev;
      });
    }
  }, [openaiChat.response, openaiChat.isLoading, currentProvider, activeSection, router]);

  // Handle OpenAI error
  useEffect(() => {
    if (openaiChat.error && !openaiChat.isLoading && currentProvider === 'openai') {
      setMessages(prev => {
        const last = prev[prev.length - 1];
        if (last?.role === 'assistant' && last?.content === '...') {
          return [...prev.slice(0, -1), {
            role: 'assistant',
            content: getErrorMessage(openaiChat.error!.message),
            provider: 'openai',
            isError: true,
            canRetry: true,
          }];
        }
        return prev;
      });
    }
  }, [openaiChat.error, openaiChat.isLoading, currentProvider]);

  // Handle Perplexity response completion
  useEffect(() => {
    if (perplexityChat.response && !perplexityChat.isLoading && currentProvider === 'perplexity') {
      setMessages(prev => {
        const last = prev[prev.length - 1];
        if (last?.role === 'assistant' && last?.content === '...') {
          const suggestions = getSmartSuggestions('', activeSection);
          return [...prev.slice(0, -1), { role: 'assistant', content: perplexityChat.response, provider: 'perplexity', suggestions }];
        }
        return prev;
      });
    }
  }, [perplexityChat.response, perplexityChat.isLoading, currentProvider, activeSection]);

  // Handle Perplexity error
  useEffect(() => {
    if (perplexityChat.error && !perplexityChat.isLoading && currentProvider === 'perplexity') {
      setMessages(prev => {
        const last = prev[prev.length - 1];
        if (last?.role === 'assistant' && last?.content === '...') {
          return [...prev.slice(0, -1), {
            role: 'assistant',
            content: getErrorMessage(perplexityChat.error!.message),
            provider: 'perplexity',
            isError: true,
            canRetry: true,
          }];
        }
        return prev;
      });
    }
  }, [perplexityChat.error, perplexityChat.isLoading, currentProvider]);

  function getErrorMessage(errMsg: string): string {
    if (errMsg.includes('timed out') || errMsg.includes('TIMEOUT')) {
      return '⏱ The AI took too long to respond. This may be a temporary issue.\n\nPlease try again or ask a shorter question.';
    }
    if (errMsg.includes('API key') || errMsg.includes('not configured') || errMsg.includes('401')) {
      return '⚠ AI assistant is temporarily unavailable.\n\nThe AI provider is not configured. Please check back later or explore the platform sections directly.';
    }
    if (errMsg.includes('429') || errMsg.includes('rate limit')) {
      return '⏳ Too many requests. Please wait a moment and try again.';
    }
    if (errMsg.includes('500') || errMsg.includes('502') || errMsg.includes('503')) {
      return '🔧 The AI service is experiencing issues. Please try again in a moment.';
    }
    if (errMsg.includes('network') || errMsg.includes('fetch') || errMsg.includes('Network')) {
      return '📡 Connection issue. Please check your internet connection and try again.';
    }
    return '⚠ AI assistant encountered an error. Please try again.\n\nIf the issue persists, explore the platform sections directly.';
  }

  const sendQuery = useCallback((query: string) => {
    if (!query.trim() || openaiChat.isLoading || perplexityChat.isLoading) return;

    const searchResults = searchInternalContent(query);
    const userMsg: Message = { role: 'user', content: query };
    const needsRealTime = detectNeedsRealTime(query);
    const provider: 'openai' | 'perplexity' = needsRealTime ? 'perplexity' : 'openai';
    setCurrentProvider(provider);
    setLastQuery(query);

    const updatedMessages = [...messages, userMsg];
    setMessages([...updatedMessages, { role: 'assistant', content: '...', provider, searchResults: searchResults.slice(0, 3) }]);
    setInput('');

    const systemPrompt = buildSystemPrompt(
      languageInfo.label,
      languageInfo.nativeLabel,
      language,
      activeSection,
      visitedSections,
      query
    );

    const apiMessages = [
      { role: 'system' as const, content: systemPrompt },
      ...updatedMessages.slice(-8).map(m => ({ role: m.role as 'user' | 'assistant', content: m.content })),
    ];

    if (provider === 'perplexity') {
      perplexityChat.sendMessage(apiMessages);
    } else {
      openaiChat.sendMessage(apiMessages, { max_completion_tokens: 1000 });
    }
  }, [messages, openaiChat, perplexityChat, language, languageInfo, activeSection, visitedSections]);

  const retryLastQuery = useCallback(() => {
    if (!lastQuery) return;
    // Remove the error message
    setMessages(prev => prev.filter((_, i) => i < prev.length - 1));
    openaiChat.reset();
    perplexityChat.reset();
    setTimeout(() => sendQuery(lastQuery), 100);
  }, [lastQuery, sendQuery, openaiChat, perplexityChat]);

  const startTour = useCallback(() => {
    setMode('tour');
    setTourStep(0);
    const step = TOUR_STEPS[0];
    setMessages(prev => [...prev, {
      role: 'assistant',
      content: `🗺️ **Guided Tour — Step 1/${TOUR_STEPS.length}: ${step.title}**\n\n${step.narration}\n\nNavigating now...`,
      provider: 'openai',
      suggestions: ['Next stop →', 'Skip tour', 'Ask a question'],
    }]);
    setTimeout(() => router.push(step.route), 1000);
  }, [router]);

  const nextTourStep = useCallback(() => {
    const next = tourStep + 1;
    if (next >= TOUR_STEPS.length) {
      setMode('chat');
      setTourStep(0);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `✅ **Tour complete!** You've seen all 6 sections of the platform.\n\nWhat would you like to explore in depth?`,
        provider: 'openai',
        suggestions: ['Show me Projects', 'Tell me about the journey', 'Contact Fazliddin →'],
      }]);
      return;
    }
    setTourStep(next);
    const step = TOUR_STEPS[next];
    setMessages(prev => [...prev, {
      role: 'assistant',
      content: `🗺️ **Step ${next + 1}/${TOUR_STEPS.length}: ${step.title}**\n\n${step.narration}\n\nNavigating now...`,
      provider: 'openai',
      suggestions: next < TOUR_STEPS.length - 1 ? ['Next stop →', 'Skip tour', 'Ask a question'] : ['Finish tour ✓'],
    }]);
    setTimeout(() => router.push(step.route), 1000);
  }, [tourStep, router]);

  const handleSuggestion = useCallback((suggestion: string) => {
    if (suggestion === 'Take me on a tour' || suggestion === 'Start Guided Tour →') {
      startTour();
      return;
    }
    if (suggestion === 'Next stop →') {
      nextTourStep();
      return;
    }
    if (suggestion === 'Skip tour' || suggestion === 'Finish tour ✓') {
      setMode('chat');
      setTourStep(0);
      return;
    }
    // Navigation shortcuts
    const navMap: Record<string, string> = {
      'View Projects →': '/projects',
      'Show me his projects': '/projects',
      'Open Experiments Lab →': '/experiments',
      'Open Future Vision →': '/future-vision',
      'View Developer Journey →': '/developer-journey',
      'View Mistakes & Lessons →': '/mistakes-lessons',
      'Contact Fazliddin →': '/contact',
      'Open Contact page →': '/contact',
      'View Skill Map →': '/future-vision',
    };
    if (navMap[suggestion]) {
      router.push(navMap[suggestion]);
      setMessages(prev => [...prev,
        { role: 'user', content: suggestion },
        { role: 'assistant', content: `Navigating to ${suggestion.replace(' →', '')}...`, provider: 'openai', suggestions: getSmartSuggestions(suggestion, activeSection) },
      ]);
      return;
    }
    sendQuery(suggestion.replace(' →', ''));
  }, [startTour, nextTourStep, router, sendQuery, activeSection]);

  const isLoading = openaiChat.isLoading || perplexityChat.isLoading;

  // ── Floating button ───────────────────────────────────────────────────────
  if (!open) {
    return (
      <>
        {testMode && <AITestPanel onClose={() => setTestMode(false)} />}
        <div style={{ position: 'fixed', bottom: 28, right: 28, zIndex: 750, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
          {/* Test mode toggle */}
          <button
            onClick={() => setTestMode(v => !v)}
            aria-label="Toggle AI Test Mode"
            title="AI Test Mode"
            style={{
              padding: '5px 10px', borderRadius: 8,
              background: testMode ? 'rgba(0,230,118,0.12)' : 'rgba(4,6,14,0.95)',
              border: `1px solid ${testMode ? 'rgba(0,230,118,0.35)' : 'rgba(0,180,255,0.2)'}`,
              color: testMode ? '#00E676' : 'rgba(0,180,255,0.55)',
              cursor: 'pointer', fontSize: 9,
              fontFamily: '"JetBrains Mono", monospace',
              letterSpacing: '0.08em',
              backdropFilter: 'blur(16px)',
              transition: 'all 0.2s',
            }}
          >
            ⚡ TEST
          </button>
          <button
            onClick={() => setOpen(true)}
            aria-label="Open AI Assistant"
            style={{
              width: 52, height: 52, borderRadius: '50%',
              background: 'rgba(5,7,15,0.97)',
              border: '1px solid rgba(0,180,255,0.3)',
              cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 24px rgba(0,180,255,0.15), 0 8px 32px rgba(0,0,0,0.5)',
              transition: 'all 0.3s cubic-bezier(0.16,1,0.3,1)',
              backdropFilter: 'blur(16px)',
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLElement).style.transform = 'scale(1.08)';
              (e.currentTarget as HTMLElement).style.boxShadow = '0 0 32px rgba(0,180,255,0.3), 0 8px 32px rgba(0,0,0,0.5)';
              (e.currentTarget as HTMLElement).style.borderColor = 'rgba(0,180,255,0.55)';
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLElement).style.transform = 'scale(1)';
              (e.currentTarget as HTMLElement).style.boxShadow = '0 0 24px rgba(0,180,255,0.15), 0 8px 32px rgba(0,0,0,0.5)';
              (e.currentTarget as HTMLElement).style.borderColor = 'rgba(0,180,255,0.3)';
            }}
          >
            <span style={{ fontSize: 22 }}>✦</span>
            <div style={{
              position: 'absolute', inset: -4, borderRadius: '50%',
              border: '1px solid rgba(0,180,255,0.2)',
              animation: 'glow-pulse 2.5s ease-in-out infinite',
              pointerEvents: 'none',
            }} />
          </button>
        </div>
      </>
    );
  }

  // ── Chat panel ────────────────────────────────────────────────────────────
  return (
    <>
      {testMode && <AITestPanel onClose={() => setTestMode(false)} />}
      <div style={{
        position: 'fixed', bottom: 28, right: 28, zIndex: 750,
        width: 'min(400px, calc(100vw - 32px))',
        background: 'rgba(4,6,14,0.98)',
        border: '1px solid rgba(0,180,255,0.18)',
        borderRadius: 16,
        boxShadow: '0 0 60px rgba(0,180,255,0.08), 0 24px 80px rgba(0,0,0,0.7)',
        backdropFilter: 'blur(28px)',
        display: 'flex', flexDirection: 'column',
        maxHeight: minimized ? 56 : 'min(560px, calc(100vh - 80px))',
        transition: 'max-height 0.4s cubic-bezier(0.16,1,0.3,1)',
        overflow: 'hidden',
      }}>
        {/* Header */}
        <div style={{
          padding: '12px 16px',
          borderBottom: minimized ? 'none' : '1px solid rgba(0,180,255,0.08)',
          display: 'flex', alignItems: 'center', gap: 10,
          flexShrink: 0, cursor: 'pointer',
        }} onClick={() => setMinimized(!minimized)}>
          <div style={{
            width: 32, height: 32, borderRadius: '50%',
            background: 'rgba(0,180,255,0.1)',
            border: '1px solid rgba(0,180,255,0.25)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 16, flexShrink: 0,
            boxShadow: '0 0 12px rgba(0,180,255,0.2)',
          }}>✦</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 12, fontWeight: 600, color: '#E8F4FF', letterSpacing: '0.04em' }}>
              AI Guide
            </div>
            <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: isLoading ? '#FFB800' : 'rgba(0,180,255,0.45)', letterSpacing: '0.1em' }}>
              {isLoading ? '● thinking...' : mode === 'tour' ? `TOUR ${tourStep + 1}/${TOUR_STEPS.length}` : `${currentSectionInfo?.name || 'Platform'} · ${languageInfo.code.toUpperCase()}`}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              onClick={e => { e.stopPropagation(); setTestMode(v => !v); }}
              title="AI Test Mode"
              style={{
                width: 24, height: 24, borderRadius: 6,
                background: testMode ? 'rgba(0,230,118,0.1)' : 'rgba(240,246,255,0.05)',
                border: `1px solid ${testMode ? 'rgba(0,230,118,0.3)' : 'rgba(240,246,255,0.08)'}`,
                color: testMode ? '#00E676' : 'rgba(240,246,255,0.4)',
                cursor: 'pointer', fontSize: 10,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >⚡</button>
            <button
              onClick={e => { e.stopPropagation(); setMinimized(!minimized); }}
              style={{ width: 24, height: 24, borderRadius: 6, background: 'rgba(240,246,255,0.05)', border: '1px solid rgba(240,246,255,0.08)', color: 'rgba(240,246,255,0.4)', cursor: 'pointer', fontSize: 11, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >{minimized ? '▲' : '▼'}</button>
            <button
              onClick={e => { e.stopPropagation(); setOpen(false); }}
              style={{ width: 24, height: 24, borderRadius: 6, background: 'rgba(240,246,255,0.05)', border: '1px solid rgba(240,246,255,0.08)', color: 'rgba(240,246,255,0.4)', cursor: 'pointer', fontSize: 11, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >✕</button>
          </div>
        </div>

        {!minimized && (
          <>
            {/* Messages */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {messages.map((msg, i) => (
                <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                  <div style={{
                    maxWidth: '88%',
                    padding: '10px 13px',
                    borderRadius: msg.role === 'user' ? '12px 12px 3px 12px' : '3px 12px 12px 12px',
                    background: msg.isError
                      ? 'rgba(255,80,80,0.06)'
                      : msg.role === 'user' ? 'rgba(0,180,255,0.12)' : 'rgba(13,18,37,0.9)',
                    border: msg.isError
                      ? '1px solid rgba(255,80,80,0.2)'
                      : msg.role === 'user' ? '1px solid rgba(0,180,255,0.25)' : '1px solid rgba(0,180,255,0.1)',
                    fontSize: 12, lineHeight: 1.65,
                    color: msg.isError ? '#FF9090' : msg.role === 'user' ? '#E8F4FF' : 'rgba(232,244,255,0.85)',
                    fontFamily: msg.content === '...' ? '"JetBrains Mono", monospace' : 'inherit',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                  }}>
                    {msg.content === '...' ? (
                      <div style={{ display: 'flex', gap: 4, alignItems: 'center', padding: '2px 0' }}>
                        {[0, 1, 2].map(j => (
                          <div key={j} style={{
                            width: 5, height: 5, borderRadius: '50%',
                            background: '#00B4FF',
                            animation: `pulse-dot 1.2s ease-in-out ${j * 0.2}s infinite`,
                          }} />
                        ))}
                      </div>
                    ) : msg.content}
                    {msg.navigatedTo && (
                      <div style={{ marginTop: 6, fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: 'rgba(0,180,255,0.5)', letterSpacing: '0.1em' }}>
                        ↗ Navigated to {msg.navigatedTo}
                      </div>
                    )}
                  </div>

                  {/* Retry button for error messages */}
                  {msg.isError && msg.canRetry && (
                    <button
                      onClick={retryLastQuery}
                      style={{
                        fontFamily: '"JetBrains Mono", monospace', fontSize: 10,
                        padding: '5px 12px', borderRadius: 6,
                        background: 'rgba(255,80,80,0.08)', border: '1px solid rgba(255,80,80,0.2)',
                        color: 'rgba(255,144,144,0.8)', cursor: 'pointer',
                        transition: 'all 0.15s', letterSpacing: '0.06em',
                      }}
                      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,80,80,0.15)'; (e.currentTarget as HTMLElement).style.color = '#00B4FF'; }}
                      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,80,80,0.08)'; (e.currentTarget as HTMLElement).style.color = 'rgba(255,144,144,0.7)'; }}
                    >
                      ↺ Retry
                    </button>
                  )}

                  {/* Search results */}
                  {msg.role === 'assistant' && msg.searchResults && msg.searchResults.length > 0 && msg.content !== '...' && !msg.isError && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, maxWidth: '88%' }}>
                      {msg.searchResults.map(r => (
                        <button
                          key={r.route}
                          onClick={() => router.push(r.route)}
                          style={{
                            fontFamily: '"JetBrains Mono", monospace', fontSize: 9,
                            padding: '3px 8px', borderRadius: 10,
                            background: 'rgba(0,180,255,0.06)', border: '1px solid rgba(0,180,255,0.18)',
                            color: 'rgba(0,180,255,0.65)', cursor: 'pointer', transition: 'all 0.15s', letterSpacing: '0.06em',
                          }}
                          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(0,180,255,0.12)'; (e.currentTarget as HTMLElement).style.color = '#00B4FF'; }}
                          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(0,180,255,0.06)'; (e.currentTarget as HTMLElement).style.color = 'rgba(0,180,255,0.65)'; }}
                        >
                          → {r.section}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Suggestions */}
                  {msg.role === 'assistant' && msg.suggestions && msg.suggestions.length > 0 && msg.content !== '...' && !msg.isError && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, maxWidth: '88%' }}>
                      {msg.suggestions.map((s, si) => (
                        <button
                          key={si}
                          onClick={() => handleSuggestion(s)}
                          style={{
                            fontFamily: '"JetBrains Mono", monospace', fontSize: 9,
                            padding: '4px 10px', borderRadius: 10,
                            background: 'rgba(0,180,255,0.05)', border: '1px solid rgba(0,180,255,0.15)',
                            color: 'rgba(0,180,255,0.6)', cursor: 'pointer', transition: 'all 0.15s', letterSpacing: '0.06em',
                          }}
                          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(0,180,255,0.1)'; (e.currentTarget as HTMLElement).style.color = '#00B4FF'; (e.currentTarget as HTMLElement).style.borderColor = 'rgba(0,180,255,0.35)'; }}
                          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(0,180,255,0.05)'; (e.currentTarget as HTMLElement).style.color = 'rgba(0,180,255,0.6)'; (e.currentTarget as HTMLElement).style.borderColor = 'rgba(0,180,255,0.15)'; }}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick actions */}
            {messages.length <= 1 && (
              <div style={{ padding: '0 14px 10px', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {[
                  { label: '🗺️ Tour', action: () => startTour() },
                  { label: '💼 For Recruiters', action: () => sendQuery('What should a recruiter know about Fazliddin?') },
                  { label: '🔍 Search', action: () => inputRef.current?.focus() },
                ].map(btn => (
                  <button
                    key={btn.label}
                    onClick={btn.action}
                    style={{
                      fontFamily: '"JetBrains Mono", monospace', fontSize: 9,
                      padding: '5px 10px', borderRadius: 6,
                      background: 'rgba(0,180,255,0.05)', border: '1px solid rgba(0,180,255,0.15)',
                      color: 'rgba(0,180,255,0.6)', cursor: 'pointer', transition: 'all 0.15s', letterSpacing: '0.06em',
                    }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(0,180,255,0.1)'; (e.currentTarget as HTMLElement).style.color = '#00B4FF'; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(0,180,255,0.05)'; (e.currentTarget as HTMLElement).style.color = 'rgba(0,180,255,0.6)'; }}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <div style={{
              padding: '10px 14px',
              borderTop: '1px solid rgba(0,180,255,0.08)',
              display: 'flex', gap: 8, alignItems: 'center',
              flexShrink: 0,
            }}>
              <input
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendQuery(input); } }}
                placeholder={t('ai.placeholder', 'Ask anything about this platform...')}
                disabled={isLoading}
                style={{
                  flex: 1,
                  background: 'rgba(0,180,255,0.04)',
                  border: '1px solid rgba(0,180,255,0.15)',
                  borderRadius: 8,
                  padding: '8px 12px',
                  color: '#E8F4FF',
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: 11,
                  outline: 'none',
                  transition: 'border-color 0.2s',
                  opacity: isLoading ? 0.6 : 1,
                }}
                onFocus={e => { (e.target as HTMLElement).style.borderColor = 'rgba(0,180,255,0.35)'; }}
                onBlur={e => { (e.target as HTMLElement).style.borderColor = 'rgba(0,180,255,0.15)'; }}
              />
              {isLoading ? (
                <button
                  onClick={() => { openaiChat.cancel(); perplexityChat.cancel(); }}
                  title="Cancel"
                  style={{
                    width: 34, height: 34, borderRadius: 8,
                    background: 'rgba(255,80,80,0.08)', border: '1px solid rgba(255,80,80,0.2)',
                    color: 'rgba(255,144,144,0.7)', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 12, flexShrink: 0, transition: 'all 0.2s',
                  }}
                >
                  ✕
                </button>
              ) : (
                <button
                  onClick={() => sendQuery(input)}
                  disabled={!input.trim()}
                  style={{
                    width: 34, height: 34, borderRadius: 8,
                    background: input.trim() ? 'rgba(0,180,255,0.15)' : 'rgba(0,180,255,0.05)',
                    border: `1px solid ${input.trim() ? 'rgba(0,180,255,0.35)' : 'rgba(0,180,255,0.1)'}`,
                    color: input.trim() ? '#00B4FF' : 'rgba(0,180,255,0.3)',
                    cursor: input.trim() ? 'pointer' : 'not-allowed',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 14, flexShrink: 0, transition: 'all 0.2s',
                  }}
                >
                  ↑
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
}
