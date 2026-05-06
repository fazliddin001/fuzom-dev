'use client';
import React, { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import Footer from '@/components/Footer';
import AIAssistant from '@/components/AIAssistant';
import { useLanguage } from '@/contexts/LanguageContext';

interface ThinkingEntry {
  id: string;
  title: string;
  category: 'design' | 'system' | 'interface' | 'architecture' | 'experimental';
  excerpt: string;
  content: string;
  tags: string[];
  date: string;
  readTime: number;
  status: 'published' | 'draft' | 'idea';
}

const THINKING_ENTRIES: ThinkingEntry[] = [
  {
    id: 'dark-ui-philosophy',
    title: 'Why Dark UIs Feel More Honest',
    category: 'design',
    excerpt: 'Dark interfaces remove the noise. They force you to think about what actually matters — the content, the hierarchy, the interaction.',
    content: `Dark UIs aren't just aesthetic — they're a philosophy. When you remove the white background, you remove the assumption that everything should be equally visible. You have to make deliberate choices about what glows, what fades, what demands attention. I've been building dark interfaces for a year now, and I've noticed something: dark UIs force better hierarchy thinking. On a white background, everything competes. On dark, you have to earn visibility with color, weight, and glow.

The cyber-blue accent I use isn't random. Blue-white light is what screens emit. It feels native to the medium. It doesn't pretend to be paper — it embraces being a screen. What I've learned: the best dark UIs aren't dark versions of light UIs. They're designed from scratch with darkness as the foundation.`,
    tags: ['UI Design', 'Color Theory', 'Dark Mode'],
    date: 'Mar 2025',
    readTime: 3,
    status: 'published',
  },
  {
    id: 'animation-as-communication',
    title: 'Animation Is Communication, Not Decoration',
    category: 'interface',
    excerpt: 'Every animation should answer a question: what changed, where did it go, what can I do next? If it doesn\'t answer a question, it\'s noise.',
    content: `I used to add animations because they looked cool. Then I started asking: what does this animation communicate?

The best animations I've built answer questions:
- Fade-in on scroll: "this content just became relevant to you"
- Slide-out on delete: "this item is leaving the system" - Pulse on a status indicator:"this is live, not static" - Typing cursor:"the system is thinking"

The worst animations I've built were purely decorative. They added visual complexity without adding information. Users had to wait for them to finish before they could act.

Rule I follow now: if I can't explain what question an animation answers, I remove it.

The animations on this platform all have jobs. The boot sequence says "this is a system initializing." The particle network says "this is a living environment." The sidebar slide says "this panel is entering your space."`,
    tags: ['Animation', 'UX', 'Motion Design'],
    date: 'Feb 2025',
    readTime: 4,
    status: 'published',
  },
  {
    id: 'component-thinking',
    title: 'Thinking in Components Changed How I See Everything',
    category: 'architecture',
    excerpt: 'Once you learn to think in components, you start seeing the world as composable pieces. A menu is a component. A thought is a component. A day is a component.',
    content: `React taught me something that goes beyond code: everything is composable.

Before React, I thought about pages. After React, I think about systems. A page is just a composition of components. A component is just a composition of smaller components. All the way down.

This thinking transferred to how I design systems:
- A design system is a component library
- A content strategy is a component library for ideas
- A daily routine is a component library for time

The hardest part of component thinking is deciding where to draw the boundaries. Too granular and you have 200 tiny components that are hard to reason about. Too coarse and you have monolithic blobs that can't be reused.

My current rule: a component should do one thing well and be easy to explain in one sentence. If I need two sentences, it's probably two components.`,
    tags: ['React', 'Architecture', 'Systems Thinking'],
    date: 'Jan 2025',
    readTime: 5,
    status: 'published',
  },
  {
    id: 'ai-as-amplifier',
    title: 'AI Is a Multiplier, Not a Replacement',
    category: 'system',
    excerpt: 'AI doesn\'t replace the developer who understands fundamentals. It amplifies them. The gap between a developer who understands and one who doesn\'t is getting wider, not smaller.',
    content: `Everyone is worried AI will replace developers. I think they're asking the wrong question.

The right question is: what kind of developer does AI amplify?

AI amplifies developers who:
- Understand what they're asking for
- Can evaluate whether the output is correct
- Know when to trust and when to verify
- Can debug when AI gets it wrong
- Have mental models of the systems they're building

AI doesn't help developers who:
- Don't understand the fundamentals - Can't tell good code from bad code
- Accept AI output without verification
- Don't know what questions to ask

I use AI every day. It makes me faster. But the times it helps most are when I already understand the problem deeply. The times it hurts most are when I use it to avoid understanding something.

The lesson: AI is a force multiplier. If you have weak fundamentals, it multiplies weakness. If you have strong fundamentals, it multiplies strength.`,
    tags: ['AI', 'Developer Growth', 'Tools'],
    date: 'Dec 2024',
    readTime: 4,
    status: 'published',
  },
  {
    id: 'learning-by-building',
    title: 'The Only Way I Actually Learn Is By Building',
    category: 'experimental',
    excerpt: 'Tutorials give you the map. Building gives you the territory. You need both, but most people stop at the map.',
    content: `I spent 4 months watching tutorials before I built anything real. I felt productive. I wasn't.

The moment I started building — really building, from a blank file, with no tutorial to follow — everything changed. I got stuck. I got frustrated. I Googled things I thought I understood. And then I actually understood them.

The difference between tutorial knowledge and real knowledge:
- Tutorial: you know what the code does
- Real: you know why it does it, when to use it, and what breaks it

My current learning process:
1. Watch/read tutorial to get the concept
2. Close the tutorial
3. Build something different from scratch using the concept
4. Get stuck
5. Figure it out
6. Build something harder

Step 4 is where the learning happens. The struggle is the point.

This platform is the result of that process. Every section represents something I got stuck on, figured out, and built.`,
    tags: ['Learning', 'Growth', 'Building'],
    date: 'Nov 2024',
    readTime: 3,
    status: 'published',
  },
  {
    id: 'multilingual-complexity',
    title: 'Building for 10 Languages Taught Me About Assumptions',
    category: 'system',
    excerpt: 'Every hardcoded string is an assumption that your user speaks your language. Multilingual development forces you to question every assumption.',
    content: `Building this platform in 10 languages was harder than I expected. Not because of the translation work — but because of how many assumptions I had baked into the code.

Assumptions I discovered:
- Text length: English "Submit" becomes "Gönder" in Turkish (same length) but "Отправить" in Russian (much longer)
- Text direction: Arabic reads right-to-left. Every layout assumption breaks.
- Date formats: "Mar 2025" means nothing in some locales
- Number formats: 1,000 vs 1.000 vs 1 000
- Pluralization: "1 project" vs "2 projects" — but Russian has 4 plural forms

The biggest lesson: internationalization is not translation. It's designing systems that don't assume a specific language, culture, or reading direction.

The fallback chain I built: current language → English → provided fallback → key itself. This means the UI never breaks, even if a translation is missing. It degrades gracefully.

Building for multiple languages made me a better developer because it forced me to separate content from structure.`,
    tags: ['i18n', 'Systems', 'Multilingual'],
    date: 'Oct 2024',
    readTime: 5,
    status: 'published',
  },
];

const CATEGORY_CONFIG = {
  design: { label: 'Design Ideas', color: '#FF6B9D', icon: '◈' },
  system: { label: 'System Thinking', color: '#00B4FF', icon: '⬡' },
  interface: { label: 'Interface Concepts', color: '#A855F7', icon: '◎' },
  architecture: { label: 'Architecture Thoughts', color: '#3ECF8E', icon: '◆' },
  experimental: { label: 'Experimental Notes', color: '#F7DF1E', icon: '⊕' },
};

export default function ThinkingRoomClient() {
  const { t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedEntry, setSelectedEntry] = useState<ThinkingEntry | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const observer = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); }),
      { threshold: 0.08 }
    );
    document.querySelectorAll('.tr-reveal').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const filtered = selectedCategory === 'all'
    ? THINKING_ENTRIES
    : THINKING_ENTRIES.filter(e => e.category === selectedCategory);

  if (!mounted) return null;

  return (
    <>
      <Sidebar />
      <div style={{ background: 'var(--bg, #05070F)', minHeight: '100vh', color: '#F0F6FF' }}>
        <style>{`
          @keyframes tr-reveal-anim {
            from { opacity: 0; transform: translateY(24px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .tr-reveal { opacity: 0; }
          .tr-reveal.visible { animation: tr-reveal-anim 0.6s cubic-bezier(0.16,1,0.3,1) both; }
          .tr-card:hover { background: rgba(0,180,255,0.05) !important; border-color: rgba(0,180,255,0.2) !important; transform: translateY(-2px); }
          .tr-card { transition: all 0.25s cubic-bezier(0.16,1,0.3,1); }
          .tr-cat-btn:hover { background: rgba(0,180,255,0.08) !important; }
        `}</style>

        {selectedEntry ? (
          /* Full entry view */
          <main style={{ maxWidth: 760, margin: '0 auto', padding: '80px 24px 80px' }}>
            <button
              onClick={() => setSelectedEntry(null)}
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                background: 'none', border: 'none',
                color: 'rgba(0,180,255,0.7)', cursor: 'pointer',
                fontFamily: '"JetBrains Mono", monospace', fontSize: 12,
                letterSpacing: '0.1em', marginBottom: 40,
                padding: 0,
              }}
            >
              ← {t('thinking.back', 'Back to Thinking Room')}
            </button>

            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '4px 12px',
              background: `rgba(${hexToRgb(CATEGORY_CONFIG[selectedEntry.category].color)}, 0.1)`,
              border: `1px solid rgba(${hexToRgb(CATEGORY_CONFIG[selectedEntry.category].color)}, 0.25)`,
              borderRadius: 4,
              fontFamily: '"JetBrains Mono", monospace', fontSize: 10,
              color: CATEGORY_CONFIG[selectedEntry.category].color,
              letterSpacing: '0.15em', marginBottom: 20,
            }}>
              {CATEGORY_CONFIG[selectedEntry.category].icon} {CATEGORY_CONFIG[selectedEntry.category].label.toUpperCase()}
            </div>

            <h1 style={{
              fontFamily: '"Space Grotesk", sans-serif',
              fontSize: 'clamp(28px, 4vw, 42px)',
              fontWeight: 800, letterSpacing: '-0.03em',
              color: '#F0F6FF', marginBottom: 16, lineHeight: 1.2,
            }}>
              {selectedEntry.title}
            </h1>

            <div style={{
              display: 'flex', gap: 16, alignItems: 'center',
              fontFamily: '"JetBrains Mono", monospace', fontSize: 11,
              color: 'rgba(240,246,255,0.4)', marginBottom: 40,
            }}>
              <span>{t('thinking.written', 'Written')} {selectedEntry.date}</span>
              <span>·</span>
              <span>{selectedEntry.readTime} {t('thinking.readtime', 'min read')}</span>
            </div>

            <div style={{
              background: 'rgba(0,180,255,0.03)',
              border: '1px solid rgba(0,180,255,0.1)',
              borderRadius: 12, padding: '28px 32px',
              marginBottom: 32,
            }}>
              {selectedEntry.content.split('\n\n').map((para, i) => (
                <p key={i} style={{
                  fontSize: 16, lineHeight: 1.8,
                  color: 'rgba(240,246,255,0.8)',
                  marginBottom: i < selectedEntry.content.split('\n\n').length - 1 ? 20 : 0,
                  fontFamily: '"Space Grotesk", sans-serif',
                }}>
                  {para}
                </p>
              ))}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {selectedEntry.tags.map(tag => (
                <span key={tag} style={{
                  padding: '4px 12px',
                  background: 'rgba(240,246,255,0.04)',
                  border: '1px solid rgba(240,246,255,0.1)',
                  borderRadius: 4,
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: 11, color: 'rgba(240,246,255,0.5)',
                }}>
                  {tag}
                </span>
              ))}
            </div>
          </main>
        ) : (
          /* Entry list view */
          <main style={{ maxWidth: 1100, margin: '0 auto', padding: '80px 24px 60px' }}>
            {/* Header */}
            <div className="tr-reveal" style={{ marginBottom: 48 }}>
              <div style={{
                fontFamily: '"JetBrains Mono", monospace', fontSize: 11,
                color: 'rgba(0,180,255,0.6)', letterSpacing: '0.25em', marginBottom: 12,
              }}>
                {t('thinking.tag', 'thinking_room.md')}
              </div>
              <h1 style={{
                fontFamily: '"Space Grotesk", sans-serif',
                fontSize: 'clamp(32px, 5vw, 52px)',
                fontWeight: 800, letterSpacing: '-0.03em',
                color: '#F0F6FF', marginBottom: 12,
              }}>
                {t('thinking.title', 'Thinking Room')}
              </h1>
              <p style={{ color: 'rgba(240,246,255,0.5)', fontSize: 16, maxWidth: 520 }}>
                {t('thinking.subtitle', "A developer's mind space — ideas, concepts, reflections")}
              </p>
            </div>

            {/* Category filters */}
            <div className="tr-reveal" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 40 }}>
              <button
                className="tr-cat-btn"
                onClick={() => setSelectedCategory('all')}
                style={{
                  padding: '7px 16px',
                  background: selectedCategory === 'all' ? 'rgba(0,180,255,0.12)' : 'rgba(240,246,255,0.04)',
                  border: `1px solid ${selectedCategory === 'all' ? 'rgba(0,180,255,0.5)' : 'rgba(240,246,255,0.1)'}`,
                  borderRadius: 6, color: selectedCategory === 'all' ? '#00B4FF' : 'rgba(240,246,255,0.5)',
                  fontFamily: '"JetBrains Mono", monospace', fontSize: 11, letterSpacing: '0.08em',
                  cursor: 'pointer', transition: 'all 0.2s',
                }}
              >
                All ({THINKING_ENTRIES.length})
              </button>
              {Object.entries(CATEGORY_CONFIG).map(([key, cfg]) => {
                const count = THINKING_ENTRIES.filter(e => e.category === key).length;
                return (
                  <button
                    key={key}
                    className="tr-cat-btn"
                    onClick={() => setSelectedCategory(key)}
                    style={{
                      padding: '7px 16px',
                      background: selectedCategory === key ? `rgba(${hexToRgb(cfg.color)}, 0.12)` : 'rgba(240,246,255,0.04)',
                      border: `1px solid ${selectedCategory === key ? cfg.color : 'rgba(240,246,255,0.1)'}`,
                      borderRadius: 6, color: selectedCategory === key ? cfg.color : 'rgba(240,246,255,0.5)',
                      fontFamily: '"JetBrains Mono", monospace', fontSize: 11, letterSpacing: '0.08em',
                      cursor: 'pointer', transition: 'all 0.2s',
                    }}
                  >
                    {cfg.icon} {t(`thinking.category.${key}`, cfg.label)} ({count})
                  </button>
                );
              })}
            </div>

            {/* Entry grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
              {filtered.map((entry, i) => {
                const cfg = CATEGORY_CONFIG[entry.category];
                return (
                  <div
                    key={entry.id}
                    className="tr-reveal tr-card"
                    style={{
                      background: 'rgba(240,246,255,0.02)',
                      border: '1px solid rgba(240,246,255,0.07)',
                      borderRadius: 14, padding: 24,
                      cursor: 'pointer',
                      animationDelay: `${i * 0.06}s`,
                    }}
                    onClick={() => setSelectedEntry(entry)}
                  >
                    {/* Category badge */}
                    <div style={{
                      display: 'inline-flex', alignItems: 'center', gap: 6,
                      padding: '3px 10px',
                      background: `rgba(${hexToRgb(cfg.color)}, 0.08)`,
                      border: `1px solid rgba(${hexToRgb(cfg.color)}, 0.2)`,
                      borderRadius: 4,
                      fontFamily: '"JetBrains Mono", monospace', fontSize: 9,
                      color: cfg.color, letterSpacing: '0.12em',
                      marginBottom: 14,
                    }}>
                      {cfg.icon} {t(`thinking.category.${entry.category}`, cfg.label).toUpperCase()}
                    </div>

                    <h3 style={{
                      fontFamily: '"Space Grotesk", sans-serif',
                      fontSize: 18, fontWeight: 700,
                      color: '#F0F6FF', marginBottom: 10, lineHeight: 1.3,
                    }}>
                      {entry.title}
                    </h3>

                    <p style={{
                      fontSize: 13, color: 'rgba(240,246,255,0.55)',
                      lineHeight: 1.65, marginBottom: 16,
                    }}>
                      {entry.excerpt}
                    </p>

                    {/* Tags */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
                      {entry.tags.slice(0, 3).map(tag => (
                        <span key={tag} style={{
                          padding: '2px 8px',
                          background: 'rgba(240,246,255,0.04)',
                          border: '1px solid rgba(240,246,255,0.08)',
                          borderRadius: 3,
                          fontFamily: '"JetBrains Mono", monospace',
                          fontSize: 9, color: 'rgba(240,246,255,0.4)',
                        }}>
                          {tag}
                        </span>
                      ))}
                    </div>

                    {/* Footer */}
                    <div style={{
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      paddingTop: 14, borderTop: '1px solid rgba(240,246,255,0.06)',
                    }}>
                      <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 10, color: 'rgba(240,246,255,0.3)' }}>
                        {entry.date} · {entry.readTime} {t('thinking.readtime', 'min read')}
                      </span>
                      <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 10, color: cfg.color }}>
                        {t('thinking.read', 'Read Reflection')} →
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </main>
        )}

        <Footer />
      </div>
      <AIAssistant currentSection="/thinking-room" />
    </>
  );
}

function hexToRgb(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return '0,180,255';
  return `${parseInt(result[1], 16)},${parseInt(result[2], 16)},${parseInt(result[3], 16)}`;
}
