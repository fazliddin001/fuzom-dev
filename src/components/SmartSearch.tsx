'use client';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface SearchResult {
  id: string;
  type: 'project' | 'experiment' | 'skill' | 'journey' | 'section';
  title: string;
  description: string;
  href: string;
  tags?: string[];
  color: string;
}

const searchData: SearchResult[] = [
  // Sections
  { id: 'sec1', type: 'section', title: 'Home', description: 'Terminal boot sequence, hero section, interactive developer environment', href: '/homepage', tags: ['home', 'start'], color: '#00B4FF' },
  { id: 'sec2', type: 'section', title: 'About', description: 'Fazliddin\'s identity, developer mindset, personal story', href: '/about', tags: ['about', 'who', 'identity'], color: '#60CFFF' },
  { id: 'sec3', type: 'section', title: 'Developer Journey', description: 'Interactive timeline from 2023 to present', href: '/developer-journey', tags: ['journey', 'timeline', 'history'], color: '#FFB800' },
  { id: 'sec4', type: 'section', title: 'Mistakes & Lessons', description: 'Honest mistakes and growth story', href: '/mistakes-lessons', tags: ['mistakes', 'lessons', 'errors'], color: '#FF6B35' },
  { id: 'sec5', type: 'section', title: 'Experiments Lab', description: '30+ coding experiments and visual demos', href: '/experiments', tags: ['experiments', 'lab', 'demos'], color: '#9F7AEA' },
  { id: 'sec6', type: 'section', title: 'Future Vision', description: 'Goals, plans, and future experiments', href: '/future-vision', tags: ['future', 'vision', 'goals'], color: '#00B4FF' },
  { id: 'sec7', type: 'section', title: 'Contact', description: 'Collaboration, hiring, questions', href: '/contact', tags: ['contact', 'hire', 'email'], color: '#68D391' },

  // Projects
  { id: 'p1', type: 'project', title: 'DevTrack', description: 'Kanban-style task manager with drag-and-drop', href: '/projects', tags: ['Next.js', 'TypeScript', 'Tailwind', 'hard', 'complex'], color: '#00B4FF' },
  { id: 'p2', type: 'project', title: 'WeatherNow', description: 'Real-time weather app with animated icons', href: '/projects', tags: ['JavaScript', 'OpenWeather API', 'animation'], color: '#60CFFF' },
  { id: 'p3', type: 'project', title: 'CodeQuiz', description: 'JavaScript quiz platform for learners', href: '/projects', tags: ['React', 'JavaScript', 'useState', 'interactive'], color: '#FFB800' },
  { id: 'p4', type: 'project', title: 'PortfolioV1', description: 'First portfolio — HTML/CSS/JS', href: '/projects', tags: ['HTML', 'CSS', 'Vanilla JS', 'first', 'beginner'], color: '#FF6B35' },
  { id: 'p5', type: 'project', title: 'BlogEngine', description: 'Markdown-powered blog with Next.js App Router', href: '/projects', tags: ['Next.js', 'MDX', 'TypeScript', 'fullstack'], color: '#9F7AEA' },
  { id: 'p6', type: 'project', title: 'PixelCraft', description: 'Browser-based pixel art editor with canvas', href: '/projects', tags: ['Canvas API', 'JavaScript', 'creative', 'visual'], color: '#FF3B3B' },
  { id: 'p7', type: 'project', title: 'This Platform', description: 'AI-powered multilingual developer portfolio', href: '/projects', tags: ['Next.js', 'TypeScript', 'AI', 'Supabase', 'best', 'proud', 'hardest'], color: '#00B4FF' },

  // Experiments
  { id: 'e1', type: 'experiment', title: 'Particle System', description: 'Canvas-based particle engine with mouse interaction', href: '/experiments', tags: ['Canvas', 'Physics', 'animation'], color: '#00B4FF' },
  { id: 'e2', type: 'experiment', title: 'Glitch Text Effect', description: 'Character randomization with color split', href: '/experiments', tags: ['JavaScript', 'Animation', 'CSS', 'visual'], color: '#60CFFF' },
  { id: 'e3', type: 'experiment', title: 'Wave Oscillator', description: 'Multi-layered sine wave animation', href: '/experiments', tags: ['Canvas', 'Math', 'animation'], color: '#9F7AEA' },
  { id: 'e4', type: 'experiment', title: 'Matrix Rain', description: 'Digital rain with katakana characters', href: '/experiments', tags: ['Canvas', 'Retro', 'animation'], color: '#00B4FF' },
  { id: 'e5', type: 'experiment', title: 'Typing Speed Test', description: 'Real-time WPM counter with accuracy', href: '/experiments', tags: ['Interactive', 'Input', 'JavaScript'], color: '#FFB800' },
  { id: 'e6', type: 'experiment', title: 'RGB Color Mixer', description: 'Live color picker with hex output', href: '/experiments', tags: ['Color', 'CSS', 'interactive'], color: '#FF6B35' },
  { id: 'e7', type: 'experiment', title: 'Flow Field', description: 'Perlin-style noise flow field visualization', href: '/experiments', tags: ['Canvas', 'Generative', 'animation'], color: '#9F7AEA' },
  { id: 'e8', type: 'experiment', title: 'Gravity Simulator', description: 'Physics-based bouncing balls', href: '/experiments', tags: ['Physics', 'Canvas', 'simulation'], color: '#FF6B35' },

  // Skills
  { id: 's1', type: 'skill', title: 'React & Next.js', description: 'Frontend framework expertise — hooks, SSR, App Router', href: '/about', tags: ['Frontend', 'JavaScript'], color: '#61DAFB' },
  { id: 's2', type: 'skill', title: 'TypeScript', description: 'Type-safe JavaScript for scalable applications', href: '/about', tags: ['Language', 'JavaScript'], color: '#3178C6' },
  { id: 's3', type: 'skill', title: 'Supabase', description: 'Backend-as-a-service — auth, database, storage', href: '/about', tags: ['Backend', 'Database'], color: '#3ECF8E' },
  { id: 's4', type: 'skill', title: 'Canvas API', description: 'Browser-based 2D graphics and animations', href: '/about', tags: ['Graphics', 'Animation'], color: '#F7DF1E' },
  { id: 's5', type: 'skill', title: 'CSS & Animations', description: 'Advanced CSS, keyframes, transitions, Tailwind', href: '/about', tags: ['Styling', 'Animation'], color: '#38BDF8' },
  { id: 's6', type: 'skill', title: 'AI Integrations', description: 'OpenAI, Perplexity, Gemini API integrations', href: '/about', tags: ['AI', 'APIs'], color: '#9F7AEA' },

  // Journey
  { id: 'j1', type: 'journey', title: 'Started Programming', description: 'September 2023 — first HTML/CSS tutorial', href: '/developer-journey', tags: ['2023', 'beginning', 'start'], color: '#FFB800' },
  { id: 'j2', type: 'journey', title: 'JavaScript Mastery', description: 'Late 2023 — DOM manipulation, async/await, APIs', href: '/developer-journey', tags: ['2023', 'JavaScript'], color: '#F7DF1E' },
  { id: 'j3', type: 'journey', title: 'React Ecosystem', description: 'Early 2024 — components, hooks, state management', href: '/developer-journey', tags: ['2024', 'React'], color: '#61DAFB' },
  { id: 'j4', type: 'journey', title: 'Full-Stack Development', description: '2024 — Next.js, databases, authentication', href: '/developer-journey', tags: ['2024', 'fullstack'], color: '#00B4FF' },
  { id: 'j5', type: 'journey', title: 'AI-Powered Systems', description: '2025 — OpenAI, Perplexity, intelligent apps', href: '/developer-journey', tags: ['2025', 'AI'], color: '#9F7AEA' },
];

// ── AI Intent Parser ──────────────────────────────────────────────────────────
interface ParsedIntent {
  action: 'navigate' | 'filter' | 'search';
  route?: string;
  filterType?: string;
  filterTag?: string;
  query?: string;
}

function parseIntent(q: string): ParsedIntent | null {
  const lower = q.toLowerCase().trim();

  // Navigation intents
  const navPatterns: Array<[RegExp, string]> = [
    [/\b(open|go to|show|navigate|take me to|visit)\s+(home|homepage|main)\b/, '/homepage'],
    [/\b(open|go to|show|navigate|take me to|visit)\s+(about|who is|identity)\b/, '/about'],
    [/\b(open|go to|show|navigate|take me to|visit)\s+(journey|timeline|history)\b/, '/developer-journey'],
    [/\b(open|go to|show|navigate|take me to|visit)\s+(mistakes|lessons|errors)\b/, '/mistakes-lessons'],
    [/\b(open|go to|show|navigate|take me to|visit)\s+(projects|work|portfolio)\b/, '/projects'],
    [/\b(open|go to|show|navigate|take me to|visit)\s+(experiments|lab|demos)\b/, '/experiments'],
    [/\b(open|go to|show|navigate|take me to|visit)\s+(future|vision|goals|plans)\b/, '/future-vision'],
    [/\b(open|go to|show|navigate|take me to|visit)\s+(contact|hire|email)\b/, '/contact'],
    [/\b(what|show)\s+(mistakes|errors|lessons)\b/, '/mistakes-lessons'],
    [/\b(what|show)\s+(experiments|lab)\b/, '/experiments'],
    [/\b(what|show)\s+(projects|work)\b/, '/projects'],
    [/\b(what|show)\s+(journey|timeline)\b/, '/developer-journey'],
    [/\b(what|show)\s+(future|vision|plans)\b/, '/future-vision'],
    [/\bhardest project\b/, '/projects'],
    [/\bbest project\b/, '/projects'],
    [/\bfirst project\b/, '/projects'],
    [/\bmost proud\b/, '/projects'],
  ];

  for (const [pattern, route] of navPatterns) {
    if (pattern.test(lower)) return { action: 'navigate', route };
  }

  // Filter intents
  const filterPatterns: Array<[RegExp, string, string]> = [
    [/\bjavascript\s+projects?\b/, 'project', 'JavaScript'],
    [/\btypescript\s+projects?\b/, 'project', 'TypeScript'],
    [/\breact\s+projects?\b/, 'project', 'React'],
    [/\bnext\.?js\s+projects?\b/, 'project', 'Next.js'],
    [/\bai\s+projects?\b/, 'project', 'AI'],
    [/\bcanvas\s+(experiments?|demos?)\b/, 'experiment', 'Canvas'],
    [/\banimation\s+(experiments?|demos?)\b/, 'experiment', 'animation'],
    [/\bphysics\s+(experiments?|demos?)\b/, 'experiment', 'Physics'],
    [/\binteractive\s+(experiments?|demos?)\b/, 'experiment', 'interactive'],
  ];

  for (const [pattern, type, tag] of filterPatterns) {
    if (pattern.test(lower)) return { action: 'filter', filterType: type, filterTag: tag };
  }

  return null;
}

const typeIcons: Record<string, string> = {
  project: '⬡', experiment: '⚗', skill: '◈', journey: '⟳', section: '◻',
};
const typeLabels: Record<string, string> = {
  project: 'PROJECT', experiment: 'EXPERIMENT', skill: 'SKILL', journey: 'JOURNEY', section: 'SECTION',
};

interface SmartSearchProps {
  open: boolean;
  onClose: () => void;
}

export default function SmartSearch({ open, onClose }: SmartSearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [activeType, setActiveType] = useState<string>('all');
  const [intentHint, setIntentHint] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const search = useCallback((q: string, type: string) => {
    if (!q.trim()) {
      setResults(type === 'all' ? searchData.slice(0, 8) : searchData.filter(d => d.type === type).slice(0, 8));
      setIntentHint(null);
      return;
    }

    // Check intent
    const intent = parseIntent(q);
    if (intent?.action === 'navigate' && intent.route) {
      setIntentHint(`↗ Navigate to ${intent.route}`);
    } else if (intent?.action === 'filter' && intent.filterTag) {
      setIntentHint(`⌕ Filter by "${intent.filterTag}"`);
    } else {
      setIntentHint(null);
    }

    // Apply filter intent
    let pool = searchData;
    if (intent?.action === 'filter' && intent.filterType && intent.filterTag) {
      pool = searchData.filter(item =>
        item.type === intent.filterType &&
        item.tags?.some(tag => tag.toLowerCase().includes(intent.filterTag!.toLowerCase()))
      );
      setResults(pool.slice(0, 10));
      return;
    }

    const lower = q.toLowerCase();
    const filtered = searchData.filter(item => {
      const matchesType = type === 'all' || item.type === type;
      const matchesQuery = item.title.toLowerCase().includes(lower) ||
        item.description.toLowerCase().includes(lower) ||
        item.tags?.some(tag => tag.toLowerCase().includes(lower));
      return matchesType && matchesQuery;
    });
    setResults(filtered.slice(0, 10));
  }, []);

  useEffect(() => {
    search(query, activeType);
    setSelectedIndex(0);
  }, [query, activeType, search]);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery('');
      setActiveType('all');
      setIntentHint(null);
    }
  }, [open]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedIndex(i => Math.min(i + 1, results.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedIndex(i => Math.max(i - 1, 0)); }
    if (e.key === 'Escape') onClose();
    if (e.key === 'Enter') {
      // Check intent first
      const intent = parseIntent(query);
      if (intent?.action === 'navigate' && intent.route) {
        router.push(intent.route);
        onClose();
        return;
      }
      if (results[selectedIndex]) {
        router.push(results[selectedIndex].href);
        onClose();
      }
    }
  };

  if (!open) return null;

  const filterTypes = ['all', 'section', 'project', 'experiment', 'skill', 'journey'];

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 9500,
        display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
        paddingTop: '12vh',
        background: 'rgba(3,5,12,0.88)',
        backdropFilter: 'blur(10px)',
        animation: 'fade-up 0.2s ease',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%', maxWidth: 660, margin: '0 16px',
          background: 'rgba(5,8,18,0.99)',
          border: '1px solid rgba(0,180,255,0.22)',
          borderRadius: 14, overflow: 'hidden',
          boxShadow: '0 0 80px rgba(0,180,255,0.12), 0 24px 64px rgba(0,0,0,0.7)',
          animation: 'ai-panel-in 0.3s cubic-bezier(0.16,1,0.3,1)',
        }}
        onClick={e => e.stopPropagation()}
      >
        <style>{`
          @keyframes ai-panel-in {
            from { opacity: 0; transform: translateY(-12px) scale(0.98); }
            to { opacity: 1; transform: translateY(0) scale(1); }
          }
        `}</style>

        {/* Search input */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 12,
          padding: '16px 20px',
          borderBottom: '1px solid rgba(0,180,255,0.1)',
        }}>
          <span style={{ color: '#00B4FF', fontSize: 18, flexShrink: 0 }}>⌕</span>
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search or ask naturally: 'show JavaScript projects', 'open experiments'..."
            style={{
              flex: 1, background: 'none', border: 'none', outline: 'none',
              color: '#E8F4FF', fontSize: 14,
              fontFamily: '"JetBrains Mono", monospace',
            }}
          />
          <div style={{
            fontFamily: '"JetBrains Mono", monospace', fontSize: 9,
            color: 'rgba(0,180,255,0.4)', padding: '3px 8px',
            border: '1px solid rgba(0,180,255,0.15)', borderRadius: 3,
            letterSpacing: '0.05em', flexShrink: 0,
          }}>ESC</div>
        </div>

        {/* Intent hint */}
        {intentHint && (
          <div style={{
            padding: '6px 20px',
            background: 'rgba(0,180,255,0.06)',
            borderBottom: '1px solid rgba(0,180,255,0.08)',
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: 10, color: '#00B4FF', letterSpacing: '0.05em',
          }}>
            {intentHint} — press Enter to execute
          </div>
        )}

        {/* Type filters */}
        <div style={{
          display: 'flex', gap: 0,
          borderBottom: '1px solid rgba(0,180,255,0.08)',
          background: 'rgba(0,0,0,0.2)',
          overflowX: 'auto',
        }}>
          {filterTypes.map(type => (
            <button
              key={type}
              onClick={() => setActiveType(type)}
              style={{
                flex: 1, minWidth: 60, padding: '8px 4px',
                background: 'none', border: 'none',
                borderBottom: activeType === type ? '2px solid #00B4FF' : '2px solid transparent',
                color: activeType === type ? '#00B4FF' : 'rgba(232,244,255,0.35)',
                fontFamily: '"JetBrains Mono", monospace', fontSize: 8,
                cursor: 'pointer', letterSpacing: '0.1em', transition: 'color 0.2s',
              }}
            >
              {type === 'all' ? 'ALL' : typeLabels[type]}
            </button>
          ))}
        </div>

        {/* Results */}
        <div style={{ maxHeight: 380, overflowY: 'auto' }}>
          {results.length === 0 ? (
            <div style={{
              padding: '32px 20px', textAlign: 'center',
              fontFamily: '"JetBrains Mono", monospace', fontSize: 12,
              color: 'rgba(0,180,255,0.4)',
            }}>
              No results for "{query}"
            </div>
          ) : (
            results.map((result, i) => (
              <Link key={result.id} href={result.href} onClick={onClose} style={{ textDecoration: 'none', display: 'block' }}>
                <div
                  style={{
                    display: 'flex', alignItems: 'center', gap: 14,
                    padding: '12px 20px',
                    background: i === selectedIndex ? 'rgba(0,180,255,0.07)' : 'transparent',
                    borderLeft: i === selectedIndex ? '2px solid #00B4FF' : '2px solid transparent',
                    cursor: 'pointer', transition: 'background 0.15s',
                  }}
                  onMouseEnter={() => setSelectedIndex(i)}
                >
                  <div style={{
                    width: 32, height: 32, borderRadius: 6, flexShrink: 0,
                    background: `${result.color}15`,
                    border: `1px solid ${result.color}30`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 14, color: result.color,
                  }}>
                    {typeIcons[result.type]}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                      <span style={{
                        fontFamily: '"JetBrains Mono", monospace', fontSize: 12,
                        fontWeight: 600, color: '#E8F4FF',
                      }}>{result.title}</span>
                      <span style={{
                        fontFamily: '"JetBrains Mono", monospace', fontSize: 8,
                        color: result.color, padding: '1px 5px',
                        border: `1px solid ${result.color}30`, borderRadius: 3,
                        letterSpacing: '0.1em',
                      }}>{typeLabels[result.type]}</span>
                    </div>
                    <div style={{ fontSize: 11, color: 'rgba(232,244,255,0.45)', lineHeight: 1.4 }}>
                      {result.description}
                    </div>
                    {result.tags && (
                      <div style={{ display: 'flex', gap: 4, marginTop: 4, flexWrap: 'wrap' }}>
                        {result.tags.slice(0, 4).map(tag => (
                          <span key={tag} style={{
                            fontFamily: '"JetBrains Mono", monospace', fontSize: 8,
                            color: 'rgba(0,180,255,0.5)', padding: '1px 5px',
                            background: 'rgba(0,180,255,0.06)', borderRadius: 3,
                          }}>{tag}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  <span style={{ color: 'rgba(0,180,255,0.3)', fontSize: 14, flexShrink: 0 }}>→</span>
                </div>
              </Link>
            ))
          )}
        </div>

        {/* Footer */}
        <div style={{
          padding: '8px 20px',
          borderTop: '1px solid rgba(0,180,255,0.06)',
          background: 'rgba(0,0,0,0.2)',
          display: 'flex', gap: 16, alignItems: 'center',
        }}>
          {[['↑↓', 'navigate'], ['↵', 'open'], ['ESC', 'close']].map(([key, label]) => (
            <div key={key} style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
              <span style={{
                fontFamily: '"JetBrains Mono", monospace', fontSize: 9,
                color: 'rgba(0,180,255,0.5)', padding: '2px 5px',
                border: '1px solid rgba(0,180,255,0.15)', borderRadius: 3,
              }}>{key}</span>
              <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: 'rgba(232,244,255,0.3)' }}>{label}</span>
            </div>
          ))}
          <div style={{ marginLeft: 'auto', fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: 'rgba(0,180,255,0.3)' }}>
            AI-powered search
          </div>
        </div>
      </div>
    </div>
  );
}
