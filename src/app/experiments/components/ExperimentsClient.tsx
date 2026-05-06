'use client';
import React, { useEffect, useRef, useState } from 'react';
import Sidebar from '@/components/Sidebar';
import Footer from '@/components/Footer';
import { useLanguage } from '@/contexts/LanguageContext';

/* ── Experiment 1: Particle Canvas ── */
function ParticleExperiment() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const [active, setActive] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    if (!active) { cancelAnimationFrame(animRef.current); return; }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    const particles: { x: number; y: number; vx: number; vy: number; life: number; maxLife: number; size: number; hue: number }[] = [];

    const spawn = (x: number, y: number) => {
      for (let i = 0; i < 5; i++) {
        particles.push({
          x, y,
          vx: (Math.random() - 0.5) * 4,
          vy: (Math.random() - 0.5) * 4,
          life: 0,
          maxLife: 60 + Math.random() * 60,
          size: Math.random() * 4 + 1,
          hue: 190 + Math.random() * 40,
        });
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      spawn(e.clientX - rect.left, e.clientY - rect.top);
    };
    canvas.addEventListener('mousemove', handleMouseMove);

    let tick = 0;
    const draw = () => {
      tick++;
      if (tick % 5 === 0) spawn(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.fillStyle = 'rgba(3,6,16,0.15)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx; p.y += p.vy;
        p.vx *= 0.98; p.vy *= 0.98;
        p.life++;
        const alpha = 1 - p.life / p.maxLife;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.hue}, 100%, 60%, ${alpha})`;
        ctx.fill();
        if (p.life >= p.maxLife) particles.splice(i, 1);
      }
      animRef.current = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(animRef.current); canvas.removeEventListener('mousemove', handleMouseMove); };
  }, [active]);

  return (
    <div style={{ position: 'relative', height: 220, cursor: 'crosshair', borderRadius: 6, overflow: 'hidden', background: '#030610' }} onClick={() => setActive(true)}>
      <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
      {!active && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(3,6,16,0.85)', fontFamily: '"JetBrains Mono", monospace', fontSize: 12, color: '#00B4FF' }}>
          [{t('experiments.activate', 'click to activate')} · move mouse to spawn]
        </div>
      )}
    </div>
  );
}

/* ── Experiment 2: Glitch Text ── */
function GlitchExperiment() {
  const [glitching, setGlitching] = useState(false);
  const [displayText, setDisplayText] = useState('FAZLIDDIN.DEV');
  const chars = '!@#$%^&*()_+-=[]{}|;:,.<>?/\\~`ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const originalText = 'FAZLIDDIN.DEV';

  const triggerGlitch = () => {
    setGlitching(true);
    let iterations = 0;
    const interval = setInterval(() => {
      setDisplayText(originalText.split('').map((char, i) => {
        if (i < iterations) return originalText[i];
        return char === ' ' ? ' ' : chars[Math.floor(Math.random() * chars.length)];
      }).join(''));
      iterations += 0.5;
      if (iterations >= originalText.length) {
        clearInterval(interval);
        setDisplayText(originalText);
        setGlitching(false);
      }
    }, 40);
  };

  return (
    <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', background: '#030610', borderRadius: 6, border: '1px solid rgba(0,180,255,0.1)' }} onClick={triggerGlitch}>
      <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 'clamp(1.2rem, 3vw, 2rem)', fontWeight: 700, color: glitching ? '#FF0040' : '#00B4FF', letterSpacing: '0.15em', textShadow: glitching ? '2px 0 #FF0040, -2px 0 #00FF41' : '0 0 20px rgba(0,180,255,0.5)', transition: 'color 0.1s' }}>
        {displayText}
      </div>
    </div>
  );
}

/* ── Experiment 3: CSS Gradient Animator ── */
function GradientExperiment() {
  const [angle, setAngle] = useState(135);
  const [active, setActive] = useState(false);
  const animRef = useRef<number>(0);

  useEffect(() => {
    if (!active) { cancelAnimationFrame(animRef.current); return; }
    const animate = () => {
      setAngle(a => (a + 0.5) % 360);
      animRef.current = requestAnimationFrame(animate);
    };
    animRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef.current);
  }, [active]);

  return (
    <div style={{ height: 220, borderRadius: 6, overflow: 'hidden', cursor: 'pointer', background: `linear-gradient(${angle}deg, #030610, #00B4FF, #A78BFA, #030610)`, transition: active ? 'none' : 'background 0.5s', display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => setActive(!active)}>
      <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 11, color: 'rgba(255,255,255,0.8)', letterSpacing: '0.2em', textShadow: '0 0 10px rgba(0,0,0,0.5)' }}>
        {active ? `${Math.round(angle)}°` : 'CLICK TO ANIMATE'}
      </div>
    </div>
  );
}

/* ── Experiment 4: Typing Speed ── */
function TypingExperiment() {
  const [input, setInput] = useState('');
  const [wpm, setWpm] = useState(0);
  const [startTime, setStartTime] = useState<number | null>(null);
  const target = 'The quick brown fox jumps over the lazy dog';

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (!startTime && val.length === 1) setStartTime(Date.now());
    setInput(val);
    if (startTime && val.length > 0) {
      const minutes = (Date.now() - startTime) / 60000;
      const words = val.trim().split(' ').length;
      setWpm(Math.round(words / minutes));
    }
  };

  return (
    <div style={{ height: 220, background: '#030610', borderRadius: 6, padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 12, lineHeight: 1.8 }}>
        {target.split('').map((char, i) => (
          <span key={i} style={{ color: i < input.length ? (input[i] === char ? '#00B4FF' : '#FF6B6B') : 'rgba(232,244,255,0.3)' }}>{char}</span>
        ))}
      </div>
      <input value={input} onChange={handleInput} placeholder="Start typing..." style={{ background: 'rgba(0,180,255,0.05)', border: '1px solid rgba(0,180,255,0.2)', borderRadius: 4, padding: '8px 12px', color: '#E8F4FF', fontFamily: '"JetBrains Mono", monospace', fontSize: 12, outline: 'none' }} />
      <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 11, color: '#00B4FF' }}>
        WPM: {wpm} | {Math.round((input.length / target.length) * 100)}% complete
      </div>
    </div>
  );
}

/* ── Experiment 5: Flow Field ── */
function FlowFieldExperiment() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const [active, setActive] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    if (!active) { cancelAnimationFrame(animRef.current); return; }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    const particles: { x: number; y: number; vx: number; vy: number; life: number }[] = [];
    for (let i = 0; i < 200; i++) {
      particles.push({ x: Math.random() * canvas.width, y: Math.random() * canvas.height, vx: 0, vy: 0, life: Math.random() * 100 });
    }
    let t2 = 0;
    const draw = () => {
      t2 += 0.005;
      ctx.fillStyle = 'rgba(3,6,16,0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        const angle = Math.sin(p.x * 0.01 + t2) * Math.cos(p.y * 0.01 + t2) * Math.PI * 2;
        p.vx = p.vx * 0.95 + Math.cos(angle) * 0.5;
        p.vy = p.vy * 0.95 + Math.sin(angle) * 0.5;
        p.x += p.vx; p.y += p.vy; p.life++;
        if (p.x < 0 || p.x > canvas.width || p.y < 0 || p.y > canvas.height || p.life > 200) {
          p.x = Math.random() * canvas.width; p.y = Math.random() * canvas.height; p.vx = 0; p.vy = 0; p.life = 0;
        }
        const alpha = Math.min(p.life / 50, 1) * 0.6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0,180,255,${alpha})`;
        ctx.fill();
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1;
        ctx.stroke();
      });
      animRef.current = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(animRef.current);
  }, [active]);

  return (
    <div style={{ position: 'relative', height: 220, cursor: 'pointer', borderRadius: 6, overflow: 'hidden', background: '#030610' }} onClick={() => setActive(!active)}>
      <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
      {!active && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(3,6,16,0.85)', fontFamily: '"JetBrains Mono", monospace', fontSize: 12, color: '#00B4FF' }}>
          [{t('experiments.activate', 'click to activate')}]
        </div>
      )}
    </div>
  );
}

/* ── Experiment 6: Gravity Simulator ── */
function GravityExperiment() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const ballsRef = useRef<{ x: number; y: number; vx: number; vy: number; r: number; color: string }[]>([]);
  const [active, setActive] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    if (!active) { cancelAnimationFrame(animRef.current); return; }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    const colors = ['#00B4FF', '#A78BFA', '#FF6B6B', '#FFB800', '#68D391'];
    for (let i = 0; i < 8; i++) {
      ballsRef.current.push({ x: Math.random() * canvas.width, y: Math.random() * canvas.height / 2, vx: (Math.random() - 0.5) * 4, vy: 0, r: 8 + Math.random() * 12, color: colors[i % colors.length] });
    }
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#030610';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ballsRef.current.forEach(b => {
        b.vy += 0.3;
        b.x += b.vx; b.y += b.vy;
        if (b.y + b.r > canvas.height) { b.y = canvas.height - b.r; b.vy *= -0.7; b.vx *= 0.98; }
        if (b.x - b.r < 0 || b.x + b.r > canvas.width) b.vx *= -0.8;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = b.color + '99';
        ctx.fill();
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 1;
        ctx.stroke();
      });
      animRef.current = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(animRef.current); ballsRef.current = []; };
  }, [active]);

  return (
    <div style={{ position: 'relative', height: 220, cursor: 'pointer', borderRadius: 6, overflow: 'hidden', background: '#030610' }} onClick={() => setActive(!active)}>
      <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
      {!active && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(3,6,16,0.85)', fontFamily: '"JetBrains Mono", monospace', fontSize: 12, color: '#00B4FF' }}>
          [{t('experiments.activate', 'click to activate')}]
        </div>
      )}
    </div>
  );
}

interface Experiment {
  id: string;
  titleKey: string;
  descKey: string;
  category: string;
  tags: string[];
  component: React.ReactNode;
  status: 'live' | 'beta' | 'wip';
}

const experimentFallbacks: Record<string, string> = {
  'exp.1.title': 'Particle System',
  'exp.1.desc': 'Interactive particle physics with mouse tracking. Each particle has velocity, decay, and color based on hue rotation.',
  'exp.2.title': 'Glitch Text Effect',
  'exp.2.desc': 'CSS + JS glitch animation that randomizes characters before resolving to the original text.',
  'exp.3.title': 'Gradient Animator',
  'exp.3.desc': 'Continuously rotating CSS gradient with real-time angle display. Pure CSS animation.',
  'exp.4.title': 'Typing Speed Test',
  'exp.4.desc': 'Real-time WPM calculator with character-level accuracy tracking.',
  'exp.5.title': 'Flow Field',
  'exp.5.desc': 'Perlin noise-based flow field simulation. 200 particles follow vector field directions.',
  'exp.6.title': 'Gravity Simulator',
  'exp.6.desc': 'Simple physics simulation with gravity, bounce, and friction. Multiple colored balls.',
};

export default function ExperimentsClient() {
  const { t } = useLanguage();
  const [filter, setFilter] = useState('all');

  const experiments: Experiment[] = [
    { id: 'e1', titleKey: 'exp.1.title', descKey: 'exp.1.desc', category: 'visual', tags: ['Canvas', 'Physics', 'Mouse'], component: <ParticleExperiment />, status: 'live' },
    { id: 'e2', titleKey: 'exp.2.title', descKey: 'exp.2.desc', category: 'animation', tags: ['CSS', 'JavaScript', 'Text'], component: <GlitchExperiment />, status: 'live' },
    { id: 'e3', titleKey: 'exp.3.title', descKey: 'exp.3.desc', category: 'visual', tags: ['CSS', 'Gradients', 'Animation'], component: <GradientExperiment />, status: 'live' },
    { id: 'e4', titleKey: 'exp.4.title', descKey: 'exp.4.desc', category: 'interactive', tags: ['Input', 'Timer', 'WPM'], component: <TypingExperiment />, status: 'live' },
    { id: 'e5', titleKey: 'exp.5.title', descKey: 'exp.5.desc', category: 'math', tags: ['Perlin Noise', 'Canvas', 'Vectors'], component: <FlowFieldExperiment />, status: 'live' },
    { id: 'e6', titleKey: 'exp.6.title', descKey: 'exp.6.desc', category: 'physics', tags: ['Physics', 'Canvas', 'Gravity'], component: <GravityExperiment />, status: 'live' },
  ];

  const filters = [
    { key: 'all', labelKey: 'experiments.filter.all' },
    { key: 'visual', labelKey: 'experiments.filter.visual' },
    { key: 'animation', labelKey: 'experiments.filter.animation' },
    { key: 'math', labelKey: 'experiments.filter.math' },
    { key: 'interactive', labelKey: 'experiments.filter.interactive' },
    { key: 'physics', labelKey: 'experiments.filter.physics' },
  ];

  const filtered = filter === 'all' ? experiments : experiments.filter(e => e.category === filter);
  const getText = (key: string) => t(key, experimentFallbacks[key] || key);

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
      <Sidebar />

      {/* Header */}
      <section style={{ paddingTop: 120, paddingBottom: 40, paddingLeft: 32, paddingRight: 32, maxWidth: 1280, margin: '0 auto' }}>
        <div className="section-tag" style={{ marginBottom: 16 }}>{t('experiments.tag', 'experiments.lab')}</div>
        <h1 style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 'clamp(2rem, 5vw, 4rem)', fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1, marginBottom: 16 }}>
          {t('experiments.title', 'Experiments')} <span className="gradient-text">Lab</span>
        </h1>
        <p style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 13, color: 'rgba(232,244,255,0.4)', letterSpacing: '0.1em' }}>
          {t('experiments.subtitle', 'Creative coding & UI experiments')}
        </p>

        {/* Lab status bar */}
        <div style={{ marginTop: 24, display: 'flex', alignItems: 'center', gap: 16, padding: '10px 16px', background: 'rgba(0,180,255,0.04)', border: '1px solid rgba(0,180,255,0.1)', borderRadius: 6, width: 'fit-content' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#00B4FF', boxShadow: '0 0 6px rgba(0,180,255,0.8)', animation: 'pulse 2s infinite' }} />
            <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: '#00B4FF', letterSpacing: '0.2em' }}>{t('experiments.status', 'LAB STATUS')}: {t('experiments.online', 'ONLINE')}</span>
          </div>
          <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: 'rgba(0,180,255,0.4)', letterSpacing: '0.1em' }}>
            {experiments.length} {t('experiments.count', 'experiments loaded')}
          </span>
        </div>
      </section>

      {/* Filters */}
      <section style={{ maxWidth: 1280, margin: '0 auto', padding: '0 32px 32px' }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {filters.map(f => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              style={{
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: 10, fontWeight: 500,
                letterSpacing: '0.1em', textTransform: 'uppercase',
                padding: '6px 14px',
                background: filter === f.key ? 'rgba(0,180,255,0.15)' : 'transparent',
                border: `1px solid ${filter === f.key ? 'rgba(0,180,255,0.4)' : 'rgba(0,180,255,0.12)'}`,
                borderRadius: 4,
                color: filter === f.key ? '#00B4FF' : 'rgba(232,244,255,0.4)',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              {t(f.labelKey)}
            </button>
          ))}
        </div>
      </section>

      {/* Experiments grid */}
      <section style={{ maxWidth: 1280, margin: '0 auto', padding: '0 32px 80px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: 24 }}>
          {filtered.map((exp) => (
            <div
              key={exp.id}
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden', transition: 'border-color 0.3s' }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = 'rgba(0,180,255,0.25)'}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'}
            >
              {/* Demo area */}
              <div style={{ borderBottom: '1px solid rgba(0,180,255,0.08)' }}>
                {exp.component}
              </div>

              {/* Info */}
              <div style={{ padding: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <h3 style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 13, fontWeight: 700, color: '#E8F4FF' }}>
                    {getText(exp.titleKey)}
                  </h3>
                  <span style={{ fontSize: 9, padding: '2px 8px', background: 'rgba(0,180,255,0.08)', border: '1px solid rgba(0,180,255,0.2)', borderRadius: 2, color: '#00B4FF', letterSpacing: '0.15em' }}>
                    {exp.status.toUpperCase()}
                  </span>
                </div>
                <p style={{ fontSize: 12, color: 'rgba(232,244,255,0.55)', lineHeight: 1.7, marginBottom: 12 }}>
                  {getText(exp.descKey)}
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {exp.tags.map(tag => (
                    <span key={tag} style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, padding: '2px 8px', background: 'rgba(0,180,255,0.04)', border: '1px solid rgba(0,180,255,0.12)', borderRadius: 2, color: 'rgba(0,180,255,0.6)', letterSpacing: '0.1em' }}>
                      {tag}
                    </span>
                  ))}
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