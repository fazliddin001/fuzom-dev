'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Sidebar from '@/components/Sidebar';
import Footer from '@/components/Footer';
import { useLanguage } from '@/contexts/LanguageContext';

interface Mistake {
  id: number;
  titleKey: string;
  mistakeKey: string;
  lessonKey: string;
  impact: 'high' | 'medium' | 'low';
  categoryKey: string;
  dateKey: string;
  icon: string;
  contextKey: string;
  whatWentWrongKey: string;
  howChangedKey: string;
  beforeKey: string;
  afterKey: string;
  relatedMilestone?: string;
}

const mistakes: Mistake[] = [
  {
    id: 1, titleKey: 'mistake.1.title', mistakeKey: 'mistake.1.mistake', lessonKey: 'mistake.1.lesson',
    impact: 'high', categoryKey: 'mistake.cat.learning', dateKey: 'mistake.1.date', icon: '⚠️',
    contextKey: 'mistake.1.context', whatWentWrongKey: 'mistake.1.wrong', howChangedKey: 'mistake.1.changed',
    beforeKey: 'mistake.1.before', afterKey: 'mistake.1.after', relatedMilestone: 'JavaScript Awakening',
  },
  {
    id: 2, titleKey: 'mistake.2.title', mistakeKey: 'mistake.2.mistake', lessonKey: 'mistake.2.lesson',
    impact: 'high', categoryKey: 'mistake.cat.tools', dateKey: 'mistake.2.date', icon: '💀',
    contextKey: 'mistake.2.context', whatWentWrongKey: 'mistake.2.wrong', howChangedKey: 'mistake.2.changed',
    beforeKey: 'mistake.2.before', afterKey: 'mistake.2.after',
  },
  {
    id: 3, titleKey: 'mistake.3.title', mistakeKey: 'mistake.3.mistake', lessonKey: 'mistake.3.lesson',
    impact: 'high', categoryKey: 'mistake.cat.learning', dateKey: 'mistake.3.date', icon: '🔄',
    contextKey: 'mistake.3.context', whatWentWrongKey: 'mistake.3.wrong', howChangedKey: 'mistake.3.changed',
    beforeKey: 'mistake.3.before', afterKey: 'mistake.3.after',
  },
  {
    id: 4, titleKey: 'mistake.4.title', mistakeKey: 'mistake.4.mistake', lessonKey: 'mistake.4.lesson',
    impact: 'medium', categoryKey: 'mistake.cat.mindset', dateKey: 'mistake.4.date', icon: '🎯',
    contextKey: 'mistake.4.context', whatWentWrongKey: 'mistake.4.wrong', howChangedKey: 'mistake.4.changed',
    beforeKey: 'mistake.4.before', afterKey: 'mistake.4.after',
  },
  {
    id: 5, titleKey: 'mistake.5.title', mistakeKey: 'mistake.5.mistake', lessonKey: 'mistake.5.lesson',
    impact: 'medium', categoryKey: 'mistake.cat.debugging', dateKey: 'mistake.5.date', icon: '🔍',
    contextKey: 'mistake.5.context', whatWentWrongKey: 'mistake.5.wrong', howChangedKey: 'mistake.5.changed',
    beforeKey: 'mistake.5.before', afterKey: 'mistake.5.after',
  },
  {
    id: 6, titleKey: 'mistake.6.title', mistakeKey: 'mistake.6.mistake', lessonKey: 'mistake.6.lesson',
    impact: 'medium', categoryKey: 'mistake.cat.community', dateKey: 'mistake.6.date', icon: '🤝',
    contextKey: 'mistake.6.context', whatWentWrongKey: 'mistake.6.wrong', howChangedKey: 'mistake.6.changed',
    beforeKey: 'mistake.6.before', afterKey: 'mistake.6.after',
  },
  {
    id: 7, titleKey: 'mistake.7.title', mistakeKey: 'mistake.7.mistake', lessonKey: 'mistake.7.lesson',
    impact: 'low', categoryKey: 'mistake.cat.architecture', dateKey: 'mistake.7.date', icon: '🏗️',
    contextKey: 'mistake.7.context', whatWentWrongKey: 'mistake.7.wrong', howChangedKey: 'mistake.7.changed',
    beforeKey: 'mistake.7.before', afterKey: 'mistake.7.after',
  },
  {
    id: 8, titleKey: 'mistake.8.title', mistakeKey: 'mistake.8.mistake', lessonKey: 'mistake.8.lesson',
    impact: 'low', categoryKey: 'mistake.cat.mindset', dateKey: 'mistake.8.date', icon: '🧘',
    contextKey: 'mistake.8.context', whatWentWrongKey: 'mistake.8.wrong', howChangedKey: 'mistake.8.changed',
    beforeKey: 'mistake.8.before', afterKey: 'mistake.8.after',
  },
];

const impactConfig = {
  high: { labelKey: 'mistakes.impact.high', color: '#FF6B6B', bg: 'rgba(255,107,107,0.08)', border: 'rgba(255,107,107,0.2)' },
  medium: { labelKey: 'mistakes.impact.medium', color: '#FFB800', bg: 'rgba(255,184,0,0.08)', border: 'rgba(255,184,0,0.2)' },
  low: { labelKey: 'mistakes.impact.low', color: '#00B4FF', bg: 'rgba(0,180,255,0.08)', border: 'rgba(0,180,255,0.2)' },
};

const fallbacks: Record<string, string> = {
  'mistake.1.title': 'Skipping the Fundamentals',
  'mistake.1.mistake': "I jumped straight into React without properly understanding JavaScript. I was copying code I didn't understand, and when things broke, I had no idea why.",
  'mistake.1.lesson': 'Fundamentals are not optional. Every hour spent on JavaScript basics saved me 10 hours of debugging React later. Master the language before the framework.',
  'mistake.1.date': 'Early 2024',
  'mistake.1.context': 'I was 4 months into learning and felt impatient. Everyone was talking about React, so I jumped in without finishing JavaScript.',
  'mistake.1.wrong': 'I was copying React code without understanding the JavaScript underneath. When bugs appeared, I had no mental model to debug them.',
  'mistake.1.changed': 'I went back to JavaScript fundamentals for 3 weeks. Now I always understand the underlying language before learning a framework.',
  'mistake.1.before': 'Jump to frameworks as fast as possible',
  'mistake.1.after': 'Master fundamentals first, frameworks second',
  'mistake.cat.learning': 'Learning Strategy',
  'mistake.2.title': 'Not Using Version Control',
  'mistake.2.mistake': "For my first 3 months, I didn't use Git. I deleted an entire project by accident and lost 2 weeks of work. I was devastated.",
  'mistake.2.lesson': 'Git is not optional. Commit early, commit often. Even bad code with version history is better than good code without it.',
  'mistake.2.date': 'Nov 2023',
  'mistake.2.context': 'I thought Git was complicated and unnecessary for small projects. I was wrong.',
  'mistake.2.wrong': 'Deleted a folder thinking it was a duplicate. Lost 2 weeks of work with no way to recover it.',
  'mistake.2.changed': 'Started using Git for every project, no matter how small. Now I commit after every meaningful change.',
  'mistake.2.before': 'Save files manually, hope nothing breaks',
  'mistake.2.after': 'Git commit after every meaningful change',
  'mistake.cat.tools': 'Tools & Workflow',
  'mistake.3.title': 'Tutorial Hell',
  'mistake.3.mistake': "I spent 4 months watching tutorials without building anything real. I felt productive but wasn't actually learning.",
  'mistake.3.lesson': 'Tutorials are a starting point, not a destination. After every tutorial, build something different from scratch.',
  'mistake.3.date': 'Dec 2023',
  'mistake.3.context': 'Tutorials felt safe. I could follow along and feel like I was learning without the discomfort of building from scratch.',
  'mistake.3.wrong': 'I could follow tutorials perfectly but couldn\'t build anything from a blank file. The knowledge wasn\'t transferring.',
  'mistake.3.changed': 'After every tutorial, I now build a different project using the same concepts. The struggle is the learning.',
  'mistake.3.before': 'Watch tutorials → feel productive → watch more',
  'mistake.3.after': 'Tutorial → build something different → struggle → learn',
  'mistake.4.title': 'Perfectionism Paralysis',
  'mistake.4.mistake': 'I spent 3 weeks designing a project before writing a single line of code. When I finally started, the design was wrong anyway.',
  'mistake.4.lesson': 'Ship ugly, iterate fast. A working ugly project teaches you more than a perfect design that never gets built.',
  'mistake.4.date': 'Feb 2024',
  'mistake.4.context': 'I wanted my first "real" project to be perfect. I designed it in Figma for weeks before touching code.',
  'mistake.4.wrong': 'The design I spent weeks on was completely wrong once I started building. The constraints of code changed everything.',
  'mistake.4.changed': 'Now I start coding within the first hour. Design evolves with the code, not before it.',
  'mistake.4.before': 'Perfect design first, then code',
  'mistake.4.after': 'Code first, refine as you go',
  'mistake.cat.mindset': 'Mindset',
  'mistake.5.title': 'Ignoring Error Messages',
  'mistake.5.mistake': "I used to panic at error messages and immediately Google the entire error. I wasn't reading what the error actually said.",
  'mistake.5.lesson': 'Error messages are documentation. Read them carefully. The answer is often in the first line.',
  'mistake.5.date': 'Mar 2024',
  'mistake.5.context': 'Error messages felt overwhelming and technical. I\'d copy-paste them into Google without reading them first.',
  'mistake.5.wrong': 'I was wasting hours Googling errors that the error message itself explained clearly.',
  'mistake.5.changed': 'Now I read the full error message first, identify the file and line number, and only Google if I still don\'t understand.',
  'mistake.5.before': 'See error → panic → Google immediately',
  'mistake.5.after': 'See error → read carefully → understand → fix',
  'mistake.cat.debugging': 'Debugging',
  'mistake.6.title': 'Not Asking for Help',
  'mistake.6.mistake': 'I spent 3 days stuck on a CSS bug because I was too proud to ask for help. The fix took 5 minutes once I posted on Stack Overflow.',
  'mistake.6.lesson': 'Asking for help is a skill. Struggling alone for days is not learning — it\'s suffering.',
  'mistake.6.date': 'Jan 2024',
  'mistake.6.context': 'I thought asking for help meant I wasn\'t smart enough. I was wrong — it means you\'re efficient.',
  'mistake.6.wrong': '3 days of frustration for a 5-minute fix. The cost of pride is time.',
  'mistake.6.changed': 'Now I give myself 30 minutes of genuine effort, then ask. Asking is a skill, not a weakness.',
  'mistake.6.before': 'Struggle alone indefinitely',
  'mistake.6.after': '30 minutes of effort, then ask',
  'mistake.cat.community': 'Community',
  'mistake.7.title': 'Over-Engineering Simple Solutions',
  'mistake.7.mistake': 'I built a complex state management system for a todo app. It took 2 weeks and was completely unnecessary.',
  'mistake.7.lesson': 'Start simple. Add complexity only when you need it. YAGNI — You Aren\'t Gonna Need It.',
  'mistake.7.date': 'Apr 2024',
  'mistake.7.context': 'I had just learned Redux and wanted to use it everywhere. A todo app became a complex state machine.',
  'mistake.7.wrong': 'Spent 2 weeks building infrastructure for a project that needed 2 hours of simple code.',
  'mistake.7.changed': 'Now I ask: "What\'s the simplest solution that works?" before reaching for complex tools.',
  'mistake.7.before': 'Use the most sophisticated solution',
  'mistake.7.after': 'Use the simplest solution that works',
  'mistake.cat.architecture': 'Architecture',
  'mistake.8.title': 'Comparing Myself to Senior Developers',
  'mistake.8.mistake': 'I constantly compared my beginner code to polished open-source projects. It made me feel like I\'d never be good enough.',
  'mistake.8.lesson': 'Compare yourself to who you were yesterday, not to someone with 10 years of experience.',
  'mistake.8.date': 'Ongoing',
  'mistake.8.context': 'GitHub was both inspiring and demoralizing. Seeing perfect code made my code feel worthless.',
  'mistake.8.wrong': 'Comparing day 30 of learning to someone\'s year 10 is not a fair comparison. It was killing my motivation.',
  'mistake.8.changed': 'Now I compare my code to my code from 3 months ago. The progress is always visible and motivating.',
  'mistake.8.before': 'Compare to experts → feel inadequate',
  'mistake.8.after': 'Compare to past self → see progress',
  'mistake.cat.mindset': 'Mindset',
};

function MistakeDetailPanel({ mistake, onClose }: { mistake: Mistake; onClose: () => void }) {
  const { t } = useLanguage();
  const impact = impactConfig[mistake.impact];
  const getText = (key: string) => t(key, fallbacks[key] || key);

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
        width: 'min(620px, 100vw)',
        background: 'var(--bg-elevated)',
        borderLeft: `1px solid ${impact.color}30`,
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
          borderBottom: `1px solid ${impact.color}20`,
          background: `${impact.color}06`,
          position: 'sticky', top: 0, zIndex: 1,
          backdropFilter: 'blur(20px)',
        }}>
          {/* Breadcrumb */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
            <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 10, color: 'rgba(0,180,255,0.4)' }}>Mistakes & Lessons</span>
            <span style={{ color: 'rgba(0,180,255,0.2)', fontSize: 10 }}>›</span>
            <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 10, color: impact.color }}>
              #{mistake.id}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{
              width: 44, height: 44, borderRadius: 10,
              background: impact.bg,
              border: `1px solid ${impact.border}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 20, flexShrink: 0,
            }}>{mistake.icon}</div>
            <div style={{ flex: 1 }}>
              <div style={{
                fontFamily: '"JetBrains Mono", monospace', fontSize: 9,
                color: impact.color, letterSpacing: '0.15em', marginBottom: 4,
              }}>
                {getText(mistake.impact === 'high' ? 'mistakes.impact.high' : mistake.impact === 'medium' ? 'mistakes.impact.medium' : 'mistakes.impact.low')} · {getText(mistake.categoryKey)}
              </div>
              <h2 style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 16, fontWeight: 700, color: '#F0F6FF' }}>
                {getText(mistake.titleKey)}
              </h2>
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
              }}
            >✕</button>
          </div>
        </div>

        {/* Content */}
        <div style={{ padding: '28px' }}>
          {/* Context */}
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: 'rgba(0,180,255,0.45)', letterSpacing: '0.2em', marginBottom: 10 }}>
              CONTEXT
            </div>
            <p style={{ fontSize: 14, color: 'rgba(240,246,255,0.7)', lineHeight: 1.8 }}>
              {getText(mistake.contextKey)}
            </p>
          </div>

          {/* What went wrong */}
          <div style={{
            marginBottom: 24, padding: '18px 20px',
            background: `${impact.color}08`,
            border: `1px solid ${impact.color}20`,
            borderLeft: `3px solid ${impact.color}`,
            borderRadius: '0 10px 10px 0',
          }}>
            <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: impact.color, letterSpacing: '0.2em', marginBottom: 8 }}>
              ⚠ WHAT WENT WRONG
            </div>
            <p style={{ fontSize: 13, color: 'rgba(240,246,255,0.75)', lineHeight: 1.8 }}>
              {getText(mistake.whatWentWrongKey)}
            </p>
          </div>

          {/* Before / After */}
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: 'rgba(0,180,255,0.45)', letterSpacing: '0.2em', marginBottom: 12 }}>
              MINDSET SHIFT
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div style={{
                padding: '14px 16px',
                background: 'rgba(255,59,59,0.06)',
                border: '1px solid rgba(255,59,59,0.15)',
                borderRadius: 8,
              }}>
                <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: '#FF6B6B', letterSpacing: '0.15em', marginBottom: 8 }}>
                  BEFORE
                </div>
                <p style={{ fontSize: 12, color: 'rgba(240,246,255,0.6)', lineHeight: 1.6 }}>
                  {getText(mistake.beforeKey)}
                </p>
              </div>
              <div style={{
                padding: '14px 16px',
                background: 'rgba(104,211,145,0.06)',
                border: '1px solid rgba(104,211,145,0.15)',
                borderRadius: 8,
              }}>
                <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: '#68D391', letterSpacing: '0.15em', marginBottom: 8 }}>
                  AFTER
                </div>
                <p style={{ fontSize: 12, color: 'rgba(240,246,255,0.6)', lineHeight: 1.6 }}>
                  {getText(mistake.afterKey)}
                </p>
              </div>
            </div>
          </div>

          {/* How approach changed */}
          <div style={{
            marginBottom: 24, padding: '18px 20px',
            background: 'rgba(104,211,145,0.06)',
            border: '1px solid rgba(104,211,145,0.15)',
            borderLeft: '3px solid #68D391',
            borderRadius: '0 10px 10px 0',
          }}>
            <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: '#68D391', letterSpacing: '0.2em', marginBottom: 8 }}>
              ✓ HOW IT CHANGED MY APPROACH
            </div>
            <p style={{ fontSize: 13, color: 'rgba(240,246,255,0.75)', lineHeight: 1.8 }}>
              {getText(mistake.howChangedKey)}
            </p>
          </div>

          {/* The lesson */}
          <div style={{
            padding: '20px',
            background: 'rgba(0,180,255,0.06)',
            border: '1px solid rgba(0,180,255,0.2)',
            borderRadius: 10,
          }}>
            <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: '#00B4FF', letterSpacing: '0.2em', marginBottom: 10 }}>
              💡 THE LESSON
            </div>
            <p style={{ fontSize: 14, color: 'rgba(240,246,255,0.85)', lineHeight: 1.8, fontWeight: 500 }}>
              {getText(mistake.lessonKey)}
            </p>
          </div>

          {/* Related milestone */}
          {mistake.relatedMilestone && (
            <div style={{
              marginTop: 20, padding: '14px 18px',
              background: 'rgba(8,12,24,0.6)',
              border: '1px solid rgba(0,180,255,0.1)',
              borderRadius: 8,
              display: 'flex', alignItems: 'center', gap: 10,
            }}>
              <span style={{ fontSize: 14 }}>◈</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: 'rgba(0,180,255,0.35)', letterSpacing: '0.15em', marginBottom: 2 }}>
                  RELATED JOURNEY MILESTONE
                </div>
                <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 12, color: 'rgba(240,246,255,0.6)' }}>
                  {mistake.relatedMilestone}
                </div>
              </div>
              <Link
                href="/developer-journey"
                onClick={onClose}
                style={{
                  fontFamily: '"JetBrains Mono", monospace', fontSize: 9,
                  padding: '4px 10px', borderRadius: 10,
                  background: 'rgba(0,180,255,0.06)', border: '1px solid rgba(0,180,255,0.18)',
                  color: 'rgba(0,180,255,0.65)', textDecoration: 'none',
                  flexShrink: 0,
                  transition: 'all 0.15s',
                }}
              >
                View Journey →
              </Link>
            </div>
          )}

          {/* Related content links */}
          <div style={{ marginTop: 20 }}>
            <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: 'rgba(0,180,255,0.4)', letterSpacing: '0.2em', marginBottom: 10 }}>
              EXPLORE RELATED
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {[
                { label: 'Developer Journey →', href: '/developer-journey' },
                { label: 'View Projects →', href: '/projects' },
                { label: 'Future Vision →', href: '/future-vision' },
              ].map(link => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={onClose}
                  style={{
                    fontFamily: '"JetBrains Mono", monospace', fontSize: 9,
                    padding: '5px 12px', borderRadius: 20,
                    background: 'rgba(0,180,255,0.04)', border: '1px solid rgba(0,180,255,0.15)',
                    color: 'rgba(0,180,255,0.65)', textDecoration: 'none',
                    transition: 'all 0.15s',
                  }}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default function MistakesClient() {
  const { t } = useLanguage();
  const [selectedMistake, setSelectedMistake] = useState<Mistake | null>(null);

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
    if (selectedMistake) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [selectedMistake]);

  const getText = (key: string) => t(key, fallbacks[key] || key);

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
      <Sidebar />

      {selectedMistake && (
        <MistakeDetailPanel mistake={selectedMistake} onClose={() => setSelectedMistake(null)} />
      )}

      {/* Header */}
      <section style={{ paddingTop: 120, paddingBottom: 60, paddingLeft: 32, paddingRight: 32, maxWidth: 1280, margin: '0 auto' }}>
        <div className="section-tag" style={{ marginBottom: 16 }}>{t('mistakes.tag', 'mistakes_and_lessons.log')}</div>
        <h1 style={{
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: 'clamp(2rem, 5vw, 4rem)',
          fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1, marginBottom: 16,
        }}>
          {t('mistakes.title', 'Mistakes')} <span className="gradient-text">&amp; Lessons</span>
        </h1>
        <p style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 13, color: 'rgba(240,246,255,0.4)', maxWidth: 600, lineHeight: 1.7, marginBottom: 16 }}>
          {t('mistakes.intro', 'These are real mistakes I made during my 2.5 year journey. I document them not as failures, but as the most valuable lessons I\'ve learned.')}
        </p>
        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
          {(['high', 'medium', 'low'] as const).map(impact => {
            const cfg = impactConfig[impact];
            const count = mistakes.filter(m => m.impact === impact).length;
            return (
              <div key={impact} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: cfg.color, boxShadow: `0 0 6px ${cfg.color}` }} />
                <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 10, color: cfg.color, letterSpacing: '0.1em' }}>
                  {t(cfg.labelKey)} ({count})
                </span>
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 12, fontFamily: '"JetBrains Mono", monospace', fontSize: 11, color: 'rgba(0,180,255,0.4)' }}>
          Click any card to read the full story →
        </div>
      </section>

      {/* Mistakes grid */}
      <section style={{ maxWidth: 1280, margin: '0 auto', padding: '0 32px 80px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 20 }}>
          {mistakes.map((mistake, idx) => {
            const impact = impactConfig[mistake.impact];
            return (
              <div
                key={mistake.id}
                className="reveal"
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid rgba(0,180,255,0.08)',
                  borderRadius: 12, padding: 28,
                  animationDelay: `${idx * 0.05}s`,
                  transition: 'border-color 0.25s, box-shadow 0.25s, transform 0.2s cubic-bezier(0.16,1,0.3,1)',
                  cursor: 'pointer',
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLElement).style.borderColor = `${impact.color}30`;
                  (e.currentTarget as HTMLElement).style.boxShadow = `0 8px 32px rgba(0,0,0,0.3), 0 0 20px ${impact.color}10`;
                  (e.currentTarget as HTMLElement).style.transform = 'translateY(-3px)';
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLElement).style.borderColor = 'rgba(0,180,255,0.08)';
                  (e.currentTarget as HTMLElement).style.boxShadow = 'none';
                  (e.currentTarget as HTMLElement).style.transform = 'none';
                }}
                onClick={() => setSelectedMistake(mistake)}
              >
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                      width: 40, height: 40, borderRadius: 8,
                      background: impact.bg, border: `1px solid ${impact.border}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 18, flexShrink: 0,
                    }}>{mistake.icon}</div>
                    <div>
                      <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: impact.color, letterSpacing: '0.15em', marginBottom: 2 }}>
                        {getText(mistake.categoryKey)}
                      </div>
                      <h3 style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 14, fontWeight: 700, color: '#F0F6FF' }}>
                        {getText(mistake.titleKey)}
                      </h3>
                    </div>
                  </div>
                  <div style={{
                    fontFamily: '"JetBrains Mono", monospace', fontSize: 8,
                    color: impact.color, padding: '3px 8px',
                    border: `1px solid ${impact.border}`,
                    borderRadius: 3, letterSpacing: '0.1em', whiteSpace: 'nowrap',
                  }}>
                    {t(impact.labelKey)}
                  </div>
                </div>

                {/* Mistake */}
                <div style={{ marginBottom: 14 }}>
                  <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: 'rgba(255,107,107,0.6)', letterSpacing: '0.15em', marginBottom: 6 }}>
                    {t('mistakes.mistake.label', 'THE MISTAKE')}
                  </div>
                  <p style={{ fontSize: 13, color: 'rgba(240,246,255,0.65)', lineHeight: 1.75 }}>
                    {getText(mistake.mistakeKey)}
                  </p>
                </div>

                {/* Lesson preview */}
                <div style={{
                  padding: '12px 14px',
                  background: 'rgba(0,180,255,0.04)',
                  border: '1px solid rgba(0,180,255,0.1)',
                  borderRadius: 6,
                  marginBottom: 14,
                }}>
                  <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: 'rgba(0,180,255,0.5)', letterSpacing: '0.15em', marginBottom: 6 }}>
                    {t('mistakes.lesson.label', 'THE LESSON')}
                  </div>
                  <p style={{ fontSize: 12, color: 'rgba(240,246,255,0.6)', lineHeight: 1.65 }}>
                    {getText(mistake.lessonKey)}
                  </p>
                </div>

                {/* Expand hint */}
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  fontFamily: '"JetBrains Mono", monospace', fontSize: 10,
                  color: 'rgba(0,180,255,0.4)',
                }}>
                  <span style={{ color: impact.color, fontSize: 10 }}>◈</span>
                  Full story, before/after mindset, how it changed me →
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <Footer />
    </div>
  );
}
