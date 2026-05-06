'use client';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import Sidebar from '@/components/Sidebar';
import Footer from '@/components/Footer';
import BootScreen from './BootScreen';
import ParticlesCanvas from './ParticlesCanvas';
import AIAssistant from '@/components/AIAssistant';
import SmartSearch from '@/components/SmartSearch';
import { DashboardActivityChart } from '@/components/DevActivityCharts';
import { useLanguage } from '@/contexts/LanguageContext';

const stats = [
  { value: '2.5', unitKey: 'stats.years', labelKey: 'stats.learning' },
  { value: '12+', unitKey: 'stats.projects', labelKey: 'stats.shipped' },
  { value: '30+', unitKey: 'stats.experiments', labelKey: 'stats.built' },
  { value: '∞', unitKey: 'stats.bugs', labelKey: 'stats.fixed' },
];

const quickLinks = [
  { labelKey: 'nav.about', href: '/about', descKey: 'home.quick.desc.about', num: '01', icon: '◉' },
  { labelKey: 'nav.journey', href: '/developer-journey', descKey: 'home.quick.desc.journey', num: '02', icon: '◈' },
  { labelKey: 'nav.projects', href: '/projects', descKey: 'home.quick.desc.projects', num: '03', icon: '◻' },
  { labelKey: 'nav.skillmap', href: '/skill-map', descKey: 'home.quick.desc.skillmap', num: '04', icon: '◎' },
  { labelKey: 'nav.experiments', href: '/experiments', descKey: 'home.quick.desc.experiments', num: '05', icon: '⬡' },
  { labelKey: 'nav.thinking', href: '/thinking-room', descKey: 'home.quick.desc.thinking', num: '06', icon: '◐' },
  { labelKey: 'nav.contact', href: '/contact', descKey: 'home.quick.desc.contact', num: '07', icon: '✉' },
];

// Floating code panel snippets
const codeSnippets = [
  {
    title: 'developer.config.ts',
    lines: [
      { type: 'comment', text: '// System initialized' },
      { type: 'keyword', text: 'const ', var: 'dev', rest: ' = {' },
      { type: 'prop', text: '  name: ', val: '"Fazliddin"' },
      { type: 'prop', text: '  stack: ', val: '["React","Next.js"]' },
      { type: 'prop', text: '  status: ', val: '"building"' },
      { type: 'close', text: '}' },
    ],
    x: '62%', y: '14%', delay: 0.5, parallaxFactor: 0.05,
  },
  {
    title: 'skills.ts',
    lines: [
      { type: 'comment', text: '// Active modules' },
      { type: 'keyword', text: 'export const ', var: 'skills', rest: ' = [' },
      { type: 'string', text: '  "TypeScript",' },
      { type: 'string', text: '  "Supabase",' },
      { type: 'string', text: '  "AI APIs"' },
      { type: 'close', text: ']' },
    ],
    x: '70%', y: '56%', delay: 0.8, parallaxFactor: 0.08,
  },
];

const floatingPanels = [
  { label: 'UPTIME', value: '99.9%', icon: '◉', x: '60%', y: '32%', delay: 1.0, parallaxFactor: 0.06 },
  { label: 'PROJECTS', value: '12+', icon: '⬡', x: '76%', y: '22%', delay: 1.2, parallaxFactor: 0.04 },
  { label: 'COMMITS', value: '847', icon: '◈', x: '82%', y: '66%', delay: 1.4, parallaxFactor: 0.07 },
];

function FloatingCodePanel({ snippet, mouseX, mouseY }: {
  snippet: typeof codeSnippets[0];
  mouseX: number;
  mouseY: number;
}) {
  const [visible, setVisible] = useState(false);
  const [typedLines, setTypedLines] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), snippet.delay * 1000);
    return () => clearTimeout(t);
  }, [snippet.delay]);

  useEffect(() => {
    if (!visible) return;
    let i = 0;
    const timer = setInterval(() => {
      i++;
      setTypedLines(i);
      if (i >= snippet.lines.length) clearInterval(timer);
    }, 100);
    return () => clearInterval(timer);
  }, [visible, snippet.lines.length]);

  const parallaxX = (mouseX - 0.5) * -1 * snippet.parallaxFactor * 200;
  const parallaxY = (mouseY - 0.5) * -1 * snippet.parallaxFactor * 120;

  return (
    <div style={{
      position: 'absolute', left: snippet.x, top: snippet.y,
      transform: `translate(${parallaxX}px, ${parallaxY}px)`,
      transition: 'transform 0.5s cubic-bezier(0.16,1,0.3,1), opacity 0.7s',
      opacity: visible ? 1 : 0,
      zIndex: 3, pointerEvents: 'none',
    }}>
      <div className="glass-panel" style={{
        borderRadius: 10, overflow: 'hidden', minWidth: 230,
        boxShadow: '0 0 40px rgba(0,180,255,0.06), 0 12px 40px rgba(0,0,0,0.5)',
      }}>
        <div style={{
          padding: '8px 12px', borderBottom: '1px solid rgba(0,180,255,0.1)',
          display: 'flex', alignItems: 'center', gap: 6,
          background: 'rgba(0,180,255,0.03)',
        }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#FF5F57' }} />
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#FEBC2E' }} />
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#28C840' }} />
          <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: 'rgba(0,180,255,0.5)', marginLeft: 4, letterSpacing: '0.05em' }}>{snippet.title}</span>
        </div>
        <div style={{ padding: '10px 14px', fontFamily: '"JetBrains Mono", monospace', fontSize: 11, lineHeight: 1.75 }}>
          {snippet.lines.slice(0, typedLines).map((line, i) => (
            <div key={i}>
              {line.type === 'comment' && <span style={{ color: '#4A5568' }}>{line.text}</span>}
              {line.type === 'keyword' && (
                <span>
                  <span style={{ color: '#9F7AEA' }}>{line.text}</span>
                  <span style={{ color: '#60CFFF' }}>{line.var}</span>
                  <span style={{ color: 'rgba(240,246,255,0.6)' }}>{line.rest}</span>
                </span>
              )}
              {line.type === 'prop' && (
                <span>
                  <span style={{ color: 'rgba(240,246,255,0.5)' }}>{line.text}</span>
                  <span style={{ color: '#00B4FF' }}>{line.val}</span>
                </span>
              )}
              {line.type === 'string' && <span style={{ color: '#68D391' }}>{line.text}</span>}
              {line.type === 'close' && <span style={{ color: 'rgba(240,246,255,0.6)' }}>{line.text}</span>}
            </div>
          ))}
          {typedLines < snippet.lines.length && (
            <span style={{ color: '#00B4FF' }} className="cursor-blink">█</span>
          )}
        </div>
      </div>
    </div>
  );
}

function FloatingMetricPanel({ panel, mouseX, mouseY }: {
  panel: typeof floatingPanels[0];
  mouseX: number;
  mouseY: number;
}) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), panel.delay * 1000);
    return () => clearTimeout(t);
  }, [panel.delay]);

  const parallaxX = (mouseX - 0.5) * -1 * panel.parallaxFactor * 200;
  const parallaxY = (mouseY - 0.5) * -1 * panel.parallaxFactor * 120;

  return (
    <div style={{
      position: 'absolute', left: panel.x, top: panel.y,
      transform: `translate(${parallaxX}px, ${parallaxY}px)`,
      transition: 'transform 0.6s cubic-bezier(0.16,1,0.3,1), opacity 0.7s',
      opacity: visible ? 1 : 0,
      zIndex: 3, pointerEvents: 'none',
    }}>
      <div className="glass-panel" style={{
        borderRadius: 10, padding: '12px 16px',
        display: 'flex', alignItems: 'center', gap: 10, minWidth: 110,
        boxShadow: '0 0 24px rgba(0,180,255,0.08)',
      }}>
        <span style={{ fontSize: 18, color: '#00B4FF', textShadow: '0 0 12px rgba(0,180,255,0.8)' }}>{panel.icon}</span>
        <div>
          <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 17, fontWeight: 700, color: '#F0F6FF', lineHeight: 1 }}>{panel.value}</div>
          <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 8, color: 'rgba(0,180,255,0.5)', letterSpacing: '0.15em', marginTop: 2 }}>{panel.label}</div>
        </div>
      </div>
    </div>
  );
}

export default function HomepageClient() {
  const [booted, setBooted] = useState(false);
  const [headlineVisible, setHeadlineVisible] = useState(false);
  const [typedText, setTypedText] = useState('');
  const [mousePos, setMousePos] = useState({ x: 0.5, y: 0.5 });
  const [searchOpen, setSearchOpen] = useState(false);
  const [hoveredLink, setHoveredLink] = useState<string | null>(null);
  const headline = 'FAZLIDDIN.DEV';
  const heroRef = useRef<HTMLElement>(null);
  const { t } = useLanguage();

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    setMousePos({
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
    });
  }, []);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    hero.addEventListener('mousemove', handleMouseMove);
    return () => hero.removeEventListener('mousemove', handleMouseMove);
  }, [handleMouseMove, booted]);

  useEffect(() => {
    if (!booted) return;
    setTimeout(() => setHeadlineVisible(true), 100);
    const subtitle = t('hero.subtitle', '> Full-stack developer | 2.5 years in the making');
    let i = 0;
    const timer = setInterval(() => {
      setTypedText(subtitle?.slice(0, i + 1));
      i++;
      if (i >= subtitle?.length) clearInterval(timer);
    }, 30);
    return () => clearInterval(timer);
  }, [booted, t]);

  useEffect(() => {
    if (!booted) return;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
        }
      }),
      { threshold: 0.08 }
    );
    document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .stagger-children')?.forEach((el) => observer?.observe(el));
    return () => observer?.disconnect();
  }, [booted]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // Foreground parallax (slowest layer)
  const parallaxX = (mousePos.x - 0.5) * -16;
  const parallaxY = (mousePos.y - 0.5) * -10;

  return (
    <>
      <BootScreen onComplete={() => setBooted(true)} />
      {booted ? (
        <div className="noise" style={{ background: 'var(--bg)', minHeight: '100vh' }}>
          <Sidebar />
          <AIAssistant currentSection="/homepage" />
          <SmartSearch open={searchOpen} onClose={() => setSearchOpen(false)} />

          {/* ── HERO ── */}
          <section
            ref={heroRef}
            className="scanlines"
            style={{
              position: 'relative', minHeight: '100vh',
              display: 'flex', alignItems: 'center', overflow: 'hidden',
            }}
          >
            {/* Background layer: particles */}
            <ParticlesCanvas />

            {/* Background layer: cyber grid */}
            <div className="cyber-grid" style={{ position: 'absolute', inset: 0, zIndex: 0 }} />

            {/* Mid layer: glow orbs with parallax */}
            <div style={{
              position: 'absolute', top: '15%', left: '5%',
              width: 600, height: 600,
              background: 'radial-gradient(circle, rgba(0,180,255,0.07) 0%, transparent 65%)',
              transform: `translate(${(mousePos.x - 0.5) * -60}px, ${(mousePos.y - 0.5) * -40}px)`,
              transition: 'transform 0.8s cubic-bezier(0.16,1,0.3,1)',
              pointerEvents: 'none', zIndex: 1,
            }} />
            <div style={{
              position: 'absolute', bottom: '10%', right: '5%',
              width: 500, height: 500,
              background: 'radial-gradient(circle, rgba(0,212,255,0.05) 0%, transparent 65%)',
              transform: `translate(${(mousePos.x - 0.5) * 40}px, ${(mousePos.y - 0.5) * 30}px)`,
              transition: 'transform 0.9s cubic-bezier(0.16,1,0.3,1)',
              pointerEvents: 'none', zIndex: 1,
            }} />

            {/* Foreground layer: floating panels */}
            {codeSnippets.map((snippet, i) => (
              <FloatingCodePanel key={i} snippet={snippet} mouseX={mousePos.x} mouseY={mousePos.y} />
            ))}
            {floatingPanels.map((panel, i) => (
              <FloatingMetricPanel key={i} panel={panel} mouseX={mousePos.x} mouseY={mousePos.y} />
            ))}

            {/* Hero content — foreground text layer */}
            <div style={{
              position: 'relative', zIndex: 4,
              maxWidth: 1280, margin: '0 auto',
              padding: '80px 32px', width: '100%',
              transform: `translate(${parallaxX * 0.02}px, ${parallaxY * 0.02}px)`,
              transition: 'transform 0.6s cubic-bezier(0.16,1,0.3,1)',
            }}>
              {/* Tag */}
              <div className="section-tag" style={{
                marginBottom: 28,
                opacity: headlineVisible ? 1 : 0,
                transform: headlineVisible ? 'translateY(0)' : 'translateY(16px)',
                transition: 'all 0.6s cubic-bezier(0.16,1,0.3,1) 0.1s',
              }}>
                {t('hero.tag', 'developer_portfolio.exe')}
              </div>

              {/* Main headline */}
              <h1
                className="glitch-text hero-text-main"
                data-text={headline}
                style={{
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: 'clamp(3.5rem, 9vw, 8.5rem)',
                  fontWeight: 800, lineHeight: 0.92,
                  letterSpacing: '-0.04em',
                  background: 'linear-gradient(135deg, #00B4FF 0%, #60CFFF 50%, #FFFFFF 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  marginBottom: 28,
                  opacity: headlineVisible ? 1 : 0,
                  transform: headlineVisible ? 'translateY(0) scale(1)' : 'translateY(40px) scale(0.96)',
                  transition: 'all 0.9s cubic-bezier(0.16,1,0.3,1) 0.2s',
                }}
              >
                {headline}
              </h1>

              {/* Typing subtitle */}
              <div style={{
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: 15, color: '#00B4FF',
                marginBottom: 52, minHeight: 24,
                opacity: headlineVisible ? 1 : 0,
                transition: 'opacity 0.6s 0.9s',
              }}>
                {typedText}
                <span className="cursor-blink" style={{ color: '#00B4FF' }}>█</span>
              </div>

              {/* CTAs */}
              <div style={{
                display: 'flex', gap: 14, flexWrap: 'wrap',
                marginBottom: 80, alignItems: 'center',
                opacity: headlineVisible ? 1 : 0,
                transform: headlineVisible ? 'translateY(0)' : 'translateY(16px)',
                transition: 'all 0.6s cubic-bezier(0.16,1,0.3,1) 1.1s',
              }}>
                <Link href="/projects">
                  <button className="btn-primary"><span>{t('hero.cta.projects', 'Explore Platform')}</span></button>
                </Link>
                <button
                  className="btn-ghost"
                  onClick={() => {
                    // Trigger AI assistant
                    const btn = document.querySelector('[title="AI Assistant"]') as HTMLButtonElement;
                    btn?.click();
                  }}
                >
                  {t('hero.cta.ai', 'Ask AI')}
                </button>
                <button
                  onClick={() => setSearchOpen(true)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    padding: '11px 16px',
                    background: 'rgba(0,180,255,0.04)',
                    border: '1px solid rgba(0,180,255,0.18)',
                    borderRadius: 6, color: 'rgba(0,180,255,0.55)',
                    fontFamily: '"JetBrains Mono", monospace', fontSize: 12,
                    cursor: 'pointer', transition: 'all 0.2s var(--ease-entrance)',
                    letterSpacing: '0.05em',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = 'rgba(0,180,255,0.09)';
                    e.currentTarget.style.borderColor = 'rgba(0,180,255,0.35)';
                    e.currentTarget.style.color = '#00B4FF';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = 'rgba(0,180,255,0.04)';
                    e.currentTarget.style.borderColor = 'rgba(0,180,255,0.18)';
                    e.currentTarget.style.color = 'rgba(0,180,255,0.55)';
                  }}
                >
                  <span>⌕</span>
                  <span>Search system</span>
                  <span style={{ padding: '2px 6px', background: 'rgba(0,180,255,0.08)', borderRadius: 3, fontSize: 10, color: 'rgba(0,180,255,0.4)' }}>⌘K</span>
                </button>
              </div>

              {/* Stats */}
              <div style={{
                display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                gap: 1, border: '1px solid rgba(0,180,255,0.1)', borderRadius: 10,
                overflow: 'hidden', maxWidth: 640,
                opacity: headlineVisible ? 1 : 0,
                transform: headlineVisible ? 'translateY(0)' : 'translateY(16px)',
                transition: 'all 0.6s cubic-bezier(0.16,1,0.3,1) 1.3s',
                boxShadow: '0 0 40px rgba(0,180,255,0.04)',
              }}>
                {stats?.map((s, i) => (
                  <div key={i} style={{
                    padding: '22px 24px',
                    background: 'rgba(0,180,255,0.025)',
                    borderRight: i < stats.length - 1 ? '1px solid rgba(0,180,255,0.07)' : 'none',
                  }}>
                    <div style={{
                      fontFamily: '"JetBrains Mono", monospace', fontSize: 30, fontWeight: 800,
                      color: '#00B4FF', lineHeight: 1,
                      textShadow: '0 0 24px rgba(0,180,255,0.5)',
                    }}>{s.value}</div>
                    <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: 'rgba(0,180,255,0.5)', letterSpacing: '0.12em', marginTop: 4 }}>
                      {t(s.unitKey, s.unitKey)}
                    </div>
                    <div style={{ fontSize: 12, color: 'rgba(240,246,255,0.4)', marginTop: 2 }}>
                      {t(s.labelKey, s.labelKey)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Scroll indicator */}
            <div style={{
              position: 'absolute', bottom: 32, left: '50%',
              transform: 'translateX(-50%)',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
              opacity: headlineVisible ? 0.45 : 0,
              transition: 'opacity 0.6s 2.2s', zIndex: 4,
            }}>
              <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: 'rgba(0,180,255,0.6)', letterSpacing: '0.3em' }}>
                {t('hero.scroll', 'SCROLL')}
              </span>
              <div style={{ width: 1, height: 40, background: 'linear-gradient(to bottom, rgba(0,180,255,0.6), transparent)' }} className="float" />
            </div>
          </section>

          {/* ── QUICK NAVIGATION ── */}
          <section style={{ padding: '80px 32px', maxWidth: 1280, margin: '0 auto' }}>
            <div className="reveal section-tag" style={{ marginBottom: 44 }}>
              {t('home.nav.title', 'navigate_system')}
            </div>
            <div className="stagger-children" style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: 1, border: '1px solid rgba(0,180,255,0.08)',
              borderRadius: 10, overflow: 'hidden',
            }}>
              {quickLinks?.map((link, i) => (
                <Link key={i} href={link.href} style={{ textDecoration: 'none' }}>
                  <div
                    className="premium-card card-shimmer"
                    style={{
                      padding: '32px 24px', cursor: 'pointer',
                      borderRadius: 0, border: 'none',
                      borderRight: i < quickLinks.length - 1 ? '1px solid rgba(0,180,255,0.06)' : 'none',
                      background: hoveredLink === link.href ? 'rgba(0,180,255,0.05)' : 'rgba(0,180,255,0.02)',
                      transition: 'background 0.25s var(--ease-entrance)',
                    }}
                    onMouseEnter={() => setHoveredLink(link.href)}
                    onMouseLeave={() => setHoveredLink(null)}
                  >
                    <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 20, color: hoveredLink === link.href ? '#00B4FF' : 'rgba(0,180,255,0.3)', marginBottom: 12, transition: 'color 0.2s, transform 0.3s var(--ease-hover)', transform: hoveredLink === link.href ? 'scale(1.1)' : 'scale(1)', display: 'inline-block' }}>
                      {link.icon}
                    </div>
                    <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 10, color: '#00B4FF', letterSpacing: '0.15em', marginBottom: 6 }}>
                      {link.num}. {t(link.labelKey, link.labelKey.split('.')[1])}
                    </div>
                    <div style={{ fontSize: 13, color: 'rgba(240,246,255,0.5)' }}>{t(link.descKey)}</div>
                    <div style={{
                      marginTop: 20, fontFamily: '"JetBrains Mono", monospace', fontSize: 18,
                      color: 'rgba(0,180,255,0.3)',
                      transform: hoveredLink === link.href ? 'translateX(6px)' : 'translateX(0)',
                      transition: 'transform 0.3s var(--ease-hover)',
                    }}>→</div>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* ── ABOUT SNIPPET ── */}
          <section style={{ padding: '60px 32px 100px', maxWidth: 1280, margin: '0 auto' }}>
            <div className="reveal" style={{
              display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, alignItems: 'center',
            }}>
              <div>
                <div className="section-tag" style={{ marginBottom: 20 }}>
                  {t('home.about.tag', 'about_this_system')}
                </div>
                <h2 style={{
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: 'clamp(1.8rem, 4vw, 3rem)',
                  fontWeight: 700, lineHeight: 1.1,
                  letterSpacing: '-0.03em', marginBottom: 20,
                }}>
                  {t('home.about.heading', 'Not a resume.')}<br />
                  <span className="gradient-text">{t('home.about.heading2', 'An experience.')}</span>
                </h2>
                <p style={{
                  fontSize: 15, lineHeight: 1.85,
                  color: 'rgba(240,246,255,0.5)',
                  marginBottom: 32, maxWidth: 480,
                }}>
                  {t('home.about.desc', 'I spent 2.5 years learning to code — through failures, late nights, broken projects, and moments of clarity. This portfolio is that journey, not just the highlights.')}
                </p>
                <Link href="/about">
                  <button className="btn-primary"><span>{t('home.about.cta', 'Read My Story')}</span></button>
                </Link>
              </div>

              <div className="terminal-window" style={{ boxShadow: '0 0 60px rgba(0,180,255,0.06)' }}>
                <div className="terminal-titlebar">
                  <div className="terminal-dot" style={{ background: '#FF5F57' }} />
                  <div className="terminal-dot" style={{ background: '#FEBC2E' }} />
                  <div className="terminal-dot" style={{ background: '#28C840' }} />
                  <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 11, color: 'rgba(240,246,255,0.4)', marginLeft: 8 }}>fazliddin@dev ~ $</span>
                </div>
                <div className="terminal-body">
                  <div><span className="code-comment">// developer.config.ts</span></div>
                  <div style={{ marginTop: 8 }}>
                    <span className="code-keyword">const </span>
                    <span className="code-var">developer</span>
                    <span> = {'{'}</span>
                  </div>
                  <div style={{ paddingLeft: 20 }}><span className="code-var">name</span>: <span className="code-string">"Fazliddin"</span>,</div>
                  <div style={{ paddingLeft: 20 }}><span className="code-var">yearsLearning</span>: <span className="code-num">2.5</span>,</div>
                  <div style={{ paddingLeft: 20 }}><span className="code-var">stack</span>: [<span className="code-string">"React"</span>, <span className="code-string">"Next.js"</span>, <span className="code-string">"TS"</span>],</div>
                  <div style={{ paddingLeft: 20 }}><span className="code-var">status</span>: <span className="code-string">"open_to_work"</span>,</div>
                  <div style={{ paddingLeft: 20 }}><span className="code-var">coffee</span>: <span className="code-num">Infinity</span>,</div>
                  <div>{'}'}</div>
                  <div style={{ marginTop: 12, color: '#00B4FF' }}><span className="cursor-blink">█</span></div>
                </div>
              </div>
            </div>
          </section>

          {/* ── ACTIVITY CHART ── */}
          <section style={{ padding: '0 32px 100px', maxWidth: 1280, margin: '0 auto' }}>
            <div className="reveal" style={{ marginBottom: 44 }}>
              <div className="section-tag">growth_analytics</div>
            </div>
            <div className="reveal">
              <DashboardActivityChart />
            </div>
          </section>

          <Footer />
        </div>
      ) : (
        // Minimal fallback so the page is never truly blank while boot screen runs
        <div style={{ minHeight: '100vh', background: '#030610' }} />
      )}
    </>
  );
}