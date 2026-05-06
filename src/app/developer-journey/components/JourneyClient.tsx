'use client';
import React, { useEffect, useState } from 'react';
import Sidebar from '@/components/Sidebar';
import Footer from '@/components/Footer';
import { JourneyGrowthChart } from '@/components/DevActivityCharts';
import { useLanguage } from '@/contexts/LanguageContext';

interface Milestone {
  date: string;
  dateKey: string;
  titleKey: string;
  subtitleKey: string;
  descKey: string;
  storyKey: string;
  turningKey: string;
  tags: string[];
  codeSnippet: { lines: { type: string; text: string; text2?: string }[] };
  color: string;
  icon: string;
  lessonsKeys?: string[];
  skills: string[];
  nextMilestone?: string;
}

const milestones: Milestone[] = [
  {
    date: 'Sep 2023',
    dateKey: 'journey.milestone.1.date',
    titleKey: 'journey.milestone.1.title',
    subtitleKey: 'journey.milestone.1.subtitle',
    descKey: 'journey.milestone.1.desc',
    storyKey: 'journey.milestone.1.story',
    turningKey: 'journey.milestone.1.turning',
    tags: ['HTML', 'CSS', 'VS Code', 'first bug'],
    color: '#FF6B35',
    icon: '🌱',
    skills: ['HTML structure', 'CSS basics', 'Browser DevTools', 'File linking'],
    lessonsKeys: ['journey.lesson.1.1', 'journey.lesson.1.2', 'journey.lesson.1.3'],
    nextMilestone: 'CSS: The Humbling',
    codeSnippet: {
      lines: [
        { type: 'comment', text: '<!-- My first HTML page -->' },
        { type: 'keyword', text: '<!DOCTYPE html>' },
        { type: 'default', text: '<html>' },
        { type: 'default', text: '  <body>' },
        { type: 'fn', text: '    <h1>Hello, World!</h1>' },
        { type: 'default', text: '  </body>' },
        { type: 'default', text: '</html>' },
      ],
    },
  },
  {
    date: 'Dec 2023',
    dateKey: 'journey.milestone.2.date',
    titleKey: 'journey.milestone.2.title',
    subtitleKey: 'journey.milestone.2.subtitle',
    descKey: 'journey.milestone.2.desc',
    storyKey: 'journey.milestone.2.story',
    turningKey: 'journey.milestone.2.turning',
    tags: ['CSS', 'Flexbox', 'Grid', 'Responsive'],
    color: '#FFB800',
    icon: '🎨',
    skills: ['Flexbox', 'CSS Grid', 'Responsive design', 'Media queries'],
    lessonsKeys: ['journey.lesson.2.1', 'journey.lesson.2.2', 'journey.lesson.2.3'],
    nextMilestone: 'JavaScript Awakening',
    codeSnippet: {
      lines: [
        { type: 'comment', text: '/* The centering problem — solved */' },
        { type: 'fn', text: '.container {' },
        { type: 'var', text: '  display', text2: ': flex;' },
        { type: 'var', text: '  align-items', text2: ': center;' },
        { type: 'var', text: '  justify-content', text2: ': center;' },
        { type: 'default', text: '}' },
      ],
    },
  },
  {
    date: 'Mar 2024',
    dateKey: 'journey.milestone.3.date',
    titleKey: 'journey.milestone.3.title',
    subtitleKey: 'journey.milestone.3.subtitle',
    descKey: 'journey.milestone.3.desc',
    storyKey: 'journey.milestone.3.story',
    turningKey: 'journey.milestone.3.turning',
    tags: ['JavaScript', 'DOM', 'Async/Await', 'APIs', 'Fetch'],
    color: '#00D4FF',
    icon: '⚡',
    skills: ['DOM manipulation', 'Event listeners', 'Async/await', 'Fetch API', 'Error handling'],
    lessonsKeys: ['journey.lesson.3.1', 'journey.lesson.3.2', 'journey.lesson.3.3'],
    nextMilestone: 'React: Thinking in Components',
    codeSnippet: {
      lines: [
        { type: 'comment', text: '// async/await — finally!' },
        { type: 'keyword', text: 'async function getWeather() {' },
        { type: 'default', text: '  const res = await fetch(url);' },
        { type: 'default', text: '  const data = await res.json();' },
        { type: 'fn', text: '  return data;' },
        { type: 'default', text: '}' },
      ],
    },
  },
  {
    date: 'Jun 2024',
    dateKey: 'journey.milestone.4.date',
    titleKey: 'journey.milestone.4.title',
    subtitleKey: 'journey.milestone.4.subtitle',
    descKey: 'journey.milestone.4.desc',
    storyKey: 'journey.milestone.4.story',
    turningKey: 'journey.milestone.4.turning',
    tags: ['React', 'useState', 'useEffect', 'Props', 'Hooks'],
    color: '#61DAFB',
    icon: '⚛️',
    skills: ['React components', 'useState/useEffect', 'Props & state', 'Custom hooks', 'Component patterns'],
    lessonsKeys: ['journey.lesson.4.1', 'journey.lesson.4.2', 'journey.lesson.4.3'],
    nextMilestone: 'Full-Stack Leap',
    codeSnippet: {
      lines: [
        { type: 'comment', text: '// React hooks clicked!' },
        { type: 'keyword', text: 'const [count, setCount] =' },
        { type: 'fn', text: '  useState(0);' },
        { type: 'default', text: '' },
        { type: 'default', text: 'return <button' },
        { type: 'fn', text: '  onClick={() => setCount(c => c+1)}' },
        { type: 'default', text: '>{count}</button>' },
      ],
    },
  },
  {
    date: 'Sep 2024',
    dateKey: 'journey.milestone.5.date',
    titleKey: 'journey.milestone.5.title',
    subtitleKey: 'journey.milestone.5.subtitle',
    descKey: 'journey.milestone.5.desc',
    storyKey: 'journey.milestone.5.story',
    turningKey: 'journey.milestone.5.turning',
    tags: ['Next.js', 'PostgreSQL', 'Auth', 'SSR', 'Deploy'],
    color: '#E8F4FF',
    icon: '🚀',
    skills: ['Next.js App Router', 'Supabase', 'Authentication', 'Server-side rendering', 'Deployment'],
    lessonsKeys: ['journey.lesson.5.1', 'journey.lesson.5.2', 'journey.lesson.5.3'],
    nextMilestone: 'AI Integration Era',
    codeSnippet: {
      lines: [
        { type: 'comment', text: '// Server-side rendering!' },
        { type: 'keyword', text: 'export async function getServerSideProps() {' },
        { type: 'default', text: '  const data = await db.query();' },
        { type: 'fn', text: '  return { props: { data } };' },
        { type: 'default', text: '}' },
      ],
    },
  },
  {
    date: 'Jan 2025',
    dateKey: 'journey.milestone.6.date',
    titleKey: 'journey.milestone.6.title',
    subtitleKey: 'journey.milestone.6.subtitle',
    descKey: 'journey.milestone.6.desc',
    storyKey: 'journey.milestone.6.story',
    turningKey: 'journey.milestone.6.turning',
    tags: ['OpenAI', 'LangChain', 'Vector DB', 'RAG', 'Streaming'],
    color: '#A78BFA',
    icon: '🤖',
    skills: ['OpenAI API', 'Streaming responses', 'Prompt engineering', 'AI system design', 'Multilingual AI'],
    lessonsKeys: ['journey.lesson.6.1', 'journey.lesson.6.2', 'journey.lesson.6.3'],
    codeSnippet: {
      lines: [
        { type: 'comment', text: '// AI integration!' },
        { type: 'keyword', text: 'const stream = await' },
        { type: 'fn', text: '  openai.chat.completions' },
        { type: 'default', text: '    .create({' },
        { type: 'string', text: '      model: "gpt-4",' },
        { type: 'default', text: '    });' },
      ],
    },
  },
];

const lessonFallbacks: Record<string, string> = {
  'journey.lesson.1.1': 'Always link your stylesheet',
  'journey.lesson.1.2': 'The browser console is your friend',
  'journey.lesson.1.3': 'Google is not cheating — it\'s a skill',
  'journey.lesson.2.1': 'Flexbox and Grid are different tools, not competitors',
  'journey.lesson.2.2': 'Mobile-first is the right approach',
  'journey.lesson.2.3': 'Design before you code',
  'journey.lesson.3.1': 'Async/await is just syntactic sugar for Promises',
  'journey.lesson.3.2': 'The event loop is not magic, it\'s a queue',
  'journey.lesson.3.3': 'console.log() is valid debugging',
  'journey.lesson.4.1': 'State flows down, events flow up',
  'journey.lesson.4.2': 'Hooks are just functions — demystify them',
  'journey.lesson.4.3': 'Re-renders are cheap, unnecessary ones are not',
  'journey.lesson.5.1': 'Server and client are different environments',
  'journey.lesson.5.2': 'SQL is worth learning properly',
  'journey.lesson.5.3': 'Deploy early, deploy often',
  'journey.lesson.6.1': 'Prompt engineering is a real skill',
  'journey.lesson.6.2': 'Token limits matter — design around them',
  'journey.lesson.6.3': 'AI augments developers, it doesn\'t replace them',
};

const storyFallbacks: Record<string, string> = {
  'journey.milestone.1.story': 'The first day was humbling. I had no idea what I was doing, but I was determined. I watched a YouTube tutorial, typed along, and when the browser showed my first webpage — even though it was just plain text — I felt something click. This was it.',
  'journey.milestone.1.turning': 'Realized that debugging is not failure — it\'s the actual work of programming.',
  'journey.milestone.2.story': 'CSS was my first real wall. I could write HTML fine, but making things look good felt impossible. I spent weeks fighting with margins, floats, and positioning. Then I found flexbox. Then grid. Suddenly layouts made sense.',
  'journey.milestone.2.turning': 'Stopped trying to memorize CSS and started understanding the layout model.',
  'journey.milestone.3.story': 'JavaScript was a different beast. The DOM, events, closures, async — each concept felt like a new language. I remember the exact moment async/await clicked: I was debugging a weather API call at 2am and suddenly understood why the data was undefined.',
  'journey.milestone.3.turning': 'Understanding asynchronous programming changed how I think about all code.',
  'journey.milestone.4.story': 'React forced me to think differently. Everything is a component. State flows down, events bubble up. I fought with useEffect for weeks. But once I understood the mental model, I couldn\'t imagine building UIs any other way.',
  'journey.milestone.4.turning': 'Learned that frameworks exist to solve real problems — not just to be trendy.',
  'journey.milestone.5.story': 'Going full-stack was terrifying. Suddenly I had to think about servers, databases, security, and deployment. Next.js made it approachable. Supabase made the database part feel manageable. My first deployed full-stack app felt like a real product.',
  'journey.milestone.5.turning': 'Realized that the frontend/backend divide is artificial — good developers understand both.',
  'journey.milestone.6.story': 'AI changed everything. Not because it replaces developers, but because it amplifies what a single developer can build. I started integrating OpenAI, then Perplexity, then building systems that feel intelligent. This portfolio itself is an AI-powered platform.',
  'journey.milestone.6.turning': 'AI is a multiplier for developers who understand fundamentals — not a replacement.',
};

function MilestoneDetail({ milestone, onClose, idx, total }: {
  milestone: Milestone;
  onClose: () => void;
  idx: number;
  total: number;
}) {
  const { t } = useLanguage();
  const getText = (key: string) => t(key, storyFallbacks[key] || lessonFallbacks[key] || key);

  return (
    <>
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0, zIndex: 799,
          background: 'rgba(3,5,12,0.8)',
          backdropFilter: 'blur(6px)',
        }}
      />
      <div style={{
        position: 'fixed', top: 0, right: 0, bottom: 0,
        width: 'min(640px, 100vw)',
        background: 'var(--bg-elevated)',
        borderLeft: `1px solid ${milestone.color}30`,
        zIndex: 800,
        overflowY: 'auto',
        boxShadow: '-20px 0 80px rgba(0,0,0,0.6)',
        animation: 'slideInRight 0.35s cubic-bezier(0.16,1,0.3,1)',
      }}>
        <style>{`
          @keyframes slideInRight {
            from { transform: translateX(100%); }
            to { transform: translateX(0); }
          }
        `}</style>

        {/* Header */}
        <div style={{
          padding: '24px 28px',
          borderBottom: `1px solid ${milestone.color}20`,
          background: `${milestone.color}06`,
          position: 'sticky', top: 0, zIndex: 1,
          backdropFilter: 'blur(20px)',
        }}>
          {/* Breadcrumb */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
            <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 10, color: 'rgba(0,180,255,0.4)' }}>Journey</span>
            <span style={{ color: 'rgba(0,180,255,0.2)', fontSize: 10 }}>›</span>
            <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 10, color: milestone.color }}>
              {getText(milestone.dateKey)}
            </span>
            <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: 'rgba(0,180,255,0.25)', marginLeft: 'auto' }}>
              {idx + 1} / {total}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{
              width: 44, height: 44, borderRadius: '50%',
              background: `${milestone.color}15`,
              border: `2px solid ${milestone.color}40`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 20, flexShrink: 0,
            }}>{milestone.icon}</div>
            <div style={{ flex: 1 }}>
              <h2 style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 18, fontWeight: 700, color: '#F0F6FF', marginBottom: 2 }}>
                {getText(milestone.titleKey)}
              </h2>
              <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 11, color: 'rgba(240,246,255,0.45)' }}>
                {getText(milestone.subtitleKey)}
              </div>
            </div>
            <button
              onClick={onClose}
              style={{
                width: 32, height: 32, borderRadius: 8,
                background: 'rgba(240,246,255,0.06)',
                border: '1px solid rgba(240,246,255,0.1)',
                color: 'rgba(240,246,255,0.5)',
                cursor: 'pointer', fontSize: 14,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all 0.15s',
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(240,246,255,0.1)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(240,246,255,0.06)'; }}
            >✕</button>
          </div>
        </div>

        {/* Content */}
        <div style={{ padding: '28px' }}>
          {/* Description */}
          <div style={{ marginBottom: 28 }}>
            <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: 'rgba(0,180,255,0.45)', letterSpacing: '0.2em', marginBottom: 10 }}>
              OVERVIEW
            </div>
            <p style={{ fontSize: 14, color: 'rgba(240,246,255,0.75)', lineHeight: 1.8 }}>
              {getText(milestone.descKey)}
            </p>
          </div>

          {/* Full story */}
          <div style={{
            marginBottom: 28,
            padding: '20px',
            background: 'rgba(8,12,24,0.8)',
            border: `1px solid ${milestone.color}18`,
            borderLeft: `3px solid ${milestone.color}`,
            borderRadius: '0 10px 10px 0',
          }}>
            <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: milestone.color, letterSpacing: '0.2em', marginBottom: 10 }}>
              THE STORY
            </div>
            <p style={{ fontSize: 13, color: 'rgba(240,246,255,0.65)', lineHeight: 1.85, fontStyle: 'italic' }}>
              "{getText(milestone.storyKey)}"
            </p>
          </div>

          {/* Turning point */}
          <div style={{
            marginBottom: 28,
            padding: '16px 20px',
            background: `${milestone.color}08`,
            border: `1px solid ${milestone.color}25`,
            borderRadius: 10,
          }}>
            <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: milestone.color, letterSpacing: '0.2em', marginBottom: 8 }}>
              ⚡ TURNING POINT
            </div>
            <p style={{ fontSize: 13, color: 'rgba(240,246,255,0.8)', lineHeight: 1.7, fontWeight: 500 }}>
              {getText(milestone.turningKey)}
            </p>
          </div>

          {/* Skills gained */}
          <div style={{ marginBottom: 28 }}>
            <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: 'rgba(0,180,255,0.45)', letterSpacing: '0.2em', marginBottom: 12 }}>
              SKILLS GAINED
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {milestone.skills.map((skill, i) => (
                <span key={i} style={{
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: 11, fontWeight: 500,
                  color: milestone.color,
                  background: `${milestone.color}0d`,
                  border: `1px solid ${milestone.color}25`,
                  borderRadius: 6,
                  padding: '5px 12px',
                }}>
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Tags */}
          <div style={{ marginBottom: 28 }}>
            <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: 'rgba(0,180,255,0.45)', letterSpacing: '0.2em', marginBottom: 12 }}>
              TECHNOLOGIES
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {milestone.tags.map(tag => (
                <span key={tag} style={{
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: 10,
                  padding: '3px 8px',
                  background: 'rgba(0,180,255,0.05)',
                  border: '1px solid rgba(0,180,255,0.12)',
                  borderRadius: 4,
                  color: 'rgba(240,246,255,0.55)',
                }}>{tag}</span>
              ))}
            </div>
          </div>

          {/* Key lessons */}
          {milestone.lessonsKeys && (
            <div style={{ marginBottom: 28 }}>
              <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: 'rgba(0,180,255,0.45)', letterSpacing: '0.2em', marginBottom: 12 }}>
                KEY LESSONS
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {milestone.lessonsKeys.map((lk, li) => (
                  <div key={li} style={{
                    display: 'flex', alignItems: 'flex-start', gap: 8,
                    padding: '10px 14px',
                    background: 'rgba(0,180,255,0.04)',
                    border: '1px solid rgba(0,180,255,0.1)',
                    borderRadius: 8,
                  }}>
                    <span style={{ color: '#00B4FF', fontSize: 12, marginTop: 1 }}>→</span>
                    <span style={{ fontSize: 12, color: 'rgba(240,246,255,0.65)', lineHeight: 1.6 }}>
                      {getText(lk)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Code snippet */}
          <div style={{ marginBottom: 28 }}>
            <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: 'rgba(0,180,255,0.45)', letterSpacing: '0.2em', marginBottom: 12 }}>
              CODE FROM THIS PHASE
            </div>
            <div style={{
              background: 'rgba(0,0,0,0.4)',
              borderRadius: 10,
              padding: '16px 20px',
              border: '1px solid rgba(0,180,255,0.08)',
            }}>
              {milestone.codeSnippet.lines.map((line, li) => (
                <div key={li} style={{
                  fontFamily: '"JetBrains Mono", monospace', fontSize: 12, lineHeight: 1.9,
                  color: line.type === 'comment' ? 'rgba(240,246,255,0.22)'
                    : line.type === 'keyword' ? '#00B4FF'
                    : line.type === 'fn' ? '#60CFFF'
                    : line.type === 'string' ? '#A8FF78'
                    : line.type === 'var'? '#FFB800' :'rgba(240,246,255,0.6)',
                }}>
                  {line.text}{line.text2 && <span style={{ color: 'rgba(240,246,255,0.6)' }}>{line.text2}</span>}
                </div>
              ))}
            </div>
          </div>

          {/* Next milestone preview */}
          {milestone.nextMilestone && (
            <div style={{
              padding: '16px 20px',
              background: 'rgba(8,12,24,0.6)',
              border: '1px solid rgba(0,180,255,0.1)',
              borderRadius: 10,
              display: 'flex', alignItems: 'center', gap: 12,
            }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: 'rgba(0,180,255,0.35)', letterSpacing: '0.15em', marginBottom: 4 }}>
                  NEXT MILESTONE
                </div>
                <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 13, color: 'rgba(240,246,255,0.6)' }}>
                  {milestone.nextMilestone} →
                </div>
              </div>
              <span style={{ fontSize: 20, opacity: 0.4 }}>→</span>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default function JourneyClient() {
  const { t } = useLanguage();
  const [expandedMilestone, setExpandedMilestone] = useState<number | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) e.target.classList.add('visible');
      }),
      { threshold: 0.1 }
    );
    document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (expandedMilestone !== null) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [expandedMilestone]);

  const getText = (key: string, fallback?: string) => t(key, fallback || lessonFallbacks[key] || storyFallbacks[key] || key);

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
      <Sidebar />

      {expandedMilestone !== null && (
        <MilestoneDetail
          milestone={milestones[expandedMilestone]}
          onClose={() => setExpandedMilestone(null)}
          idx={expandedMilestone}
          total={milestones.length}
        />
      )}

      {/* Header */}
      <section style={{ paddingTop: 120, paddingBottom: 60, paddingLeft: 32, paddingRight: 32, maxWidth: 1280, margin: '0 auto' }}>
        <div className="section-tag" style={{ marginBottom: 16 }}>{t('journey.tag', 'developer_journey.log')}</div>
        <h1 style={{
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: 'clamp(2rem, 5vw, 4rem)',
          fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1, marginBottom: 16,
        }}>
          {t('journey.title', 'Developer')} <span className="gradient-text">Journey</span>
        </h1>
        <p style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 13, color: 'rgba(240,246,255,0.4)', letterSpacing: '0.1em', marginBottom: 8 }}>
          {t('journey.subtitle', '2.5 years of learning, building, and growing')}
        </p>
        <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 11, color: 'rgba(0,180,255,0.45)' }}>
          Click any milestone to read the full story →
        </div>
      </section>

      {/* ── GROWTH CHART ── */}
      <section style={{ maxWidth: 1100, margin: '0 auto', padding: '0 32px 60px' }}>
        <JourneyGrowthChart />
      </section>

      {/* Timeline */}
      <section style={{ maxWidth: 1100, margin: '0 auto', padding: '0 32px 80px', position: 'relative' }}>
        {/* Vertical line */}
        <div style={{
          position: 'absolute', left: 'calc(32px + 20px)', top: 0, bottom: 0,
          width: 1,
          background: 'linear-gradient(to bottom, transparent, rgba(0,180,255,0.2) 10%, rgba(0,180,255,0.2) 90%, transparent)',
          pointerEvents: 'none',
        }} />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>
          {milestones.map((milestone, idx) => (
            <div
              key={idx}
              className="reveal"
              style={{
                display: 'grid', gridTemplateColumns: '40px 1fr', gap: 32,
                animationDelay: `${idx * 0.08}s`,
              }}
            >
              {/* Icon */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                <div style={{
                  width: 40, height: 40, borderRadius: '50%',
                  background: `${milestone.color}15`,
                  border: `2px solid ${milestone.color}40`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 16, flexShrink: 0, position: 'relative', zIndex: 1,
                }}>
                  {milestone.icon}
                </div>
              </div>

              {/* Card */}
              <div
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid rgba(0,180,255,0.1)',
                  borderRadius: 12, padding: 28,
                  cursor: 'pointer',
                  transition: 'border-color 0.25s, box-shadow 0.25s, transform 0.2s cubic-bezier(0.16,1,0.3,1)',
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLElement).style.borderColor = `${milestone.color}35`;
                  (e.currentTarget as HTMLElement).style.boxShadow = `0 8px 32px rgba(0,0,0,0.3), 0 0 20px ${milestone.color}10`;
                  (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLElement).style.borderColor = 'rgba(0,180,255,0.1)';
                  (e.currentTarget as HTMLElement).style.boxShadow = 'none';
                  (e.currentTarget as HTMLElement).style.transform = 'none';
                }}
                onClick={() => setExpandedMilestone(idx)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
                  <div>
                    <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 10, color: milestone.color, letterSpacing: '0.15em', marginBottom: 4 }}>
                      {getText(milestone.dateKey, milestone.date)}
                    </div>
                    <h3 style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 16, fontWeight: 700, color: '#F0F6FF', marginBottom: 4 }}>
                      {getText(milestone.titleKey)}
                    </h3>
                    <p style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 11, color: 'rgba(240,246,255,0.4)', letterSpacing: '0.05em' }}>
                      {getText(milestone.subtitleKey)}
                    </p>
                  </div>
                  <div style={{
                    fontFamily: '"JetBrains Mono", monospace', fontSize: 9,
                    color: 'rgba(0,180,255,0.4)',
                    padding: '4px 10px',
                    border: '1px solid rgba(0,180,255,0.12)',
                    borderRadius: 4,
                    letterSpacing: '0.1em',
                    whiteSpace: 'nowrap',
                  }}>
                    {milestone.skills.length} skills gained
                  </div>
                </div>

                <p style={{ fontSize: 14, color: 'rgba(240,246,255,0.65)', lineHeight: 1.8, marginBottom: 16 }}>
                  {getText(milestone.descKey)}
                </p>

                {/* Tags */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
                  {milestone.tags.map(tag => (
                    <span key={tag} style={{
                      fontFamily: '"JetBrains Mono", monospace', fontSize: 9,
                      padding: '3px 8px',
                      background: `${milestone.color}0d`,
                      border: `1px solid ${milestone.color}25`,
                      borderRadius: 3, color: milestone.color, letterSpacing: '0.1em',
                    }}>
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Expand hint */}
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  fontFamily: '"JetBrains Mono", monospace', fontSize: 10,
                  color: 'rgba(0,180,255,0.4)',
                }}>
                  <span style={{ color: milestone.color, fontSize: 12 }}>◈</span>
                  Click to read full story, turning point & lessons →
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}