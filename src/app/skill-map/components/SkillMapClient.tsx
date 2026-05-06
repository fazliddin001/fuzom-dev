'use client';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import Sidebar from '@/components/Sidebar';
import Footer from '@/components/Footer';
import AIAssistant from '@/components/AIAssistant';
import { useLanguage } from '@/contexts/LanguageContext';

interface Skill {
  id: string;
  name: string;
  level: number; // 0-100
  category: 'frontend' | 'backend' | 'tools' | 'concepts';
  icon: string;
  color: string;
  known: string;
  used: string;
  projects: string[];
  improving: string;
  connections: string[];
  x: number;
  y: number;
}

const SKILLS: Skill[] = [
  {
    id: 'html', name: 'HTML', level: 88, category: 'frontend', icon: '◻', color: '#E34F26',
    known: 'Semantic HTML5, accessibility attributes, meta tags, structured data, forms, canvas element',
    used: 'Every project — the foundation of all web work. Used semantic elements for SEO and accessibility.',
    projects: ['Developer Platform', 'Portfolio v1', 'Weather App'],
    improving: 'Web Components, advanced accessibility patterns, ARIA roles',
    connections: ['css', 'javascript'],
    x: 20, y: 25,
  },
  {
    id: 'css', name: 'CSS', level: 85, category: 'frontend', icon: '◈', color: '#1572B6',
    known: 'Flexbox, Grid, animations, transitions, custom properties, responsive design, pseudo-elements',
    used: 'All UI work. Built complex layouts, animation systems, and design tokens using CSS custom properties.',
    projects: ['Developer Platform', 'Experiments Lab', 'Portfolio v2'],
    improving: 'CSS Houdini, container queries, advanced animation timing',
    connections: ['html', 'javascript', 'uiux'],
    x: 35, y: 15,
  },
  {
    id: 'javascript', name: 'JavaScript', level: 78, category: 'frontend', icon: '⬡', color: '#F7DF1E',
    known: 'ES6+, async/await, DOM manipulation, closures, prototypes, Canvas API, Web APIs, modules',
    used: 'Core of all interactive features. Built canvas animations, API integrations, and complex state logic.',
    projects: ['Experiments Lab', 'Weather App', 'Quiz App'],
    improving: 'Advanced patterns, Web Workers, WebGL, performance optimization',
    connections: ['html', 'css', 'typescript', 'react'],
    x: 50, y: 30,
  },
  {
    id: 'typescript', name: 'TypeScript', level: 72, category: 'frontend', icon: '◆', color: '#3178C6',
    known: 'Type annotations, interfaces, generics, utility types, strict mode, type guards',
    used: 'All recent projects. This entire platform is TypeScript. Catches bugs before runtime.',
    projects: ['Developer Platform', 'Full-Stack App'],
    improving: 'Advanced generics, conditional types, template literal types',
    connections: ['javascript', 'react', 'nextjs'],
    x: 65, y: 18,
  },
  {
    id: 'react', name: 'React', level: 80, category: 'frontend', icon: '◉', color: '#61DAFB',
    known: 'Hooks, Context API, component patterns, performance optimization, refs, portals',
    used: 'Primary UI framework. Built complex interactive UIs with custom hooks and context-based state.',
    projects: ['Developer Platform', 'Task Manager', 'Quiz App'],
    improving: 'Server Components, Suspense, concurrent features, advanced patterns',
    connections: ['javascript', 'typescript', 'nextjs'],
    x: 75, y: 35,
  },
  {
    id: 'nextjs', name: 'Next.js', level: 75, category: 'frontend', icon: '▲', color: '#FFFFFF',
    known: 'App Router, Server Components, API routes, SSR/SSG, middleware, image optimization',
    used: 'This platform. Full-stack development with server-side rendering and API routes.',
    projects: ['Developer Platform', 'Full-Stack App'],
    improving: 'Advanced caching, streaming, edge functions, deployment optimization',
    connections: ['react', 'typescript', 'supabase'],
    x: 82, y: 55,
  },
  {
    id: 'uiux', name: 'UI/UX', level: 70, category: 'concepts', icon: '✦', color: '#FF6B9D',
    known: 'Design systems, color theory, typography, spacing, component hierarchy, user flows',
    used: 'Every interface. Built design token systems, consistent component libraries, and premium dark UIs.',
    projects: ['Developer Platform', 'Portfolio v2', 'Experiments Lab'],
    improving: 'Motion design, accessibility, user research, Figma advanced features',
    connections: ['css', 'animation'],
    x: 30, y: 55,
  },
  {
    id: 'animation', name: 'Animation', level: 82, category: 'concepts', icon: '◎', color: '#A855F7',
    known: 'CSS keyframes, transitions, GSAP, Canvas animations, intersection observer, parallax',
    used: 'Experiments Lab, this platform. Built 30+ animation experiments and a full animation system.',
    projects: ['Experiments Lab', 'Developer Platform', 'Particle Systems'],
    improving: 'WebGL, Three.js, physics simulations, advanced GSAP timelines',
    connections: ['css', 'javascript', 'uiux'],
    x: 18, y: 65,
  },
  {
    id: 'git', name: 'Git', level: 68, category: 'tools', icon: '⊕', color: '#F05032',
    known: 'Commits, branches, merging, rebasing, pull requests, conflict resolution, GitHub workflows',
    used: 'All projects since Nov 2023. Learned the hard way after losing 2 weeks of work without version control.',
    projects: ['All Projects'],
    improving: 'Advanced workflows, CI/CD integration, monorepo management',
    connections: ['problemsolving'],
    x: 55, y: 72,
  },
  {
    id: 'supabase', name: 'Supabase', level: 65, category: 'backend', icon: '⬢', color: '#3ECF8E',
    known: 'PostgreSQL, RLS policies, auth, real-time subscriptions, storage, edge functions',
    used: 'This platform. Database, authentication, file storage, and real-time features.',
    projects: ['Developer Platform', 'Full-Stack App'],
    improving: 'Advanced RLS patterns, edge functions, database optimization',
    connections: ['nextjs', 'apis'],
    x: 70, y: 70,
  },
  {
    id: 'apis', name: 'APIs', level: 73, category: 'backend', icon: '⊞', color: '#00D4FF',
    known: 'REST APIs, fetch, async patterns, error handling, rate limiting, API key management',
    used: 'Weather apps, AI integrations, Supabase. Built and consumed multiple APIs.',
    projects: ['Weather App', 'Developer Platform', 'AI Projects'],
    improving: 'GraphQL, WebSockets, API design patterns, caching strategies',
    connections: ['javascript', 'supabase', 'aiintegration'],
    x: 82, y: 80,
  },
  {
    id: 'aiintegration', name: 'AI Integration', level: 68, category: 'concepts', icon: '◈', color: '#FF8C42',
    known: 'OpenAI API, streaming responses, system prompts, context management, multi-provider setup',
    used: 'This platform. Built AI assistant with streaming, multilingual support, and guided tour mode.',
    projects: ['Developer Platform', 'AI Chat App'],
    improving: 'RAG systems, embeddings, fine-tuning, agent architectures',
    connections: ['apis', 'nextjs'],
    x: 45, y: 82,
  },
  {
    id: 'problemsolving', name: 'Problem Solving', level: 75, category: 'concepts', icon: '◐', color: '#68D391',
    known: 'Debugging methodology, breaking problems down, reading error messages, systematic thinking',
    used: 'Every day. Developed a systematic approach to debugging and problem decomposition.',
    projects: ['All Projects'],
    improving: 'Algorithms, data structures, system design thinking',
    connections: ['git', 'javascript'],
    x: 35, y: 82,
  },
];

const CATEGORY_COLORS = {
  frontend: '#00B4FF',
  backend: '#3ECF8E',
  tools: '#F7DF1E',
  concepts: '#A855F7',
};

function SkillNode({ skill, isSelected, isConnected, onClick, containerWidth, containerHeight }: {
  skill: Skill;
  isSelected: boolean;
  isConnected: boolean;
  onClick: () => void;
  containerWidth: number;
  containerHeight: number;
}) {
  const [hovered, setHovered] = useState(false);
  const x = (skill.x / 100) * containerWidth;
  const y = (skill.y / 100) * containerHeight;
  const radius = 28 + (skill.level / 100) * 14;
  const isActive = isSelected || isConnected;
  const opacity = isSelected || isConnected || (!isSelected && !isConnected) ? 1 : 0.3;

  return (
    <g
      transform={`translate(${x}, ${y})`}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ cursor: 'pointer', opacity, transition: 'opacity 0.3s' }}
    >
      {/* Glow ring */}
      {(isActive || hovered) && (
        <circle
          r={radius + 8}
          fill="none"
          stroke={skill.color}
          strokeWidth={1}
          opacity={0.3}
          style={{ animation: 'pulse-ring 2s ease-in-out infinite' }}
        />
      )}
      {/* Outer ring */}
      <circle
        r={radius + 4}
        fill="none"
        stroke={isSelected ? skill.color : CATEGORY_COLORS[skill.category]}
        strokeWidth={isSelected ? 2 : 1}
        opacity={isSelected ? 0.8 : 0.3}
        strokeDasharray={isSelected ? 'none' : '4 4'}
      />
      {/* Main circle */}
      <circle
        r={radius}
        fill={`rgba(${hexToRgb(skill.color)}, 0.1)`}
        stroke={isSelected ? skill.color : (hovered ? skill.color : CATEGORY_COLORS[skill.category])}
        strokeWidth={isSelected ? 2.5 : (hovered ? 2 : 1.5)}
        style={{ transition: 'all 0.2s' }}
      />
      {/* Level arc */}
      <circle
        r={radius - 4}
        fill="none"
        stroke={skill.color}
        strokeWidth={3}
        strokeDasharray={`${(skill.level / 100) * 2 * Math.PI * (radius - 4)} ${2 * Math.PI * (radius - 4)}`}
        strokeDashoffset={2 * Math.PI * (radius - 4) * 0.25}
        opacity={0.7}
        strokeLinecap="round"
      />
      {/* Icon */}
      <text
        textAnchor="middle"
        dominantBaseline="central"
        y={-4}
        fontSize={16}
        fill={skill.color}
        style={{ userSelect: 'none' }}
      >
        {skill.icon}
      </text>
      {/* Level text */}
      <text
        textAnchor="middle"
        dominantBaseline="central"
        y={10}
        fontSize={9}
        fill={skill.color}
        fontFamily='"JetBrains Mono", monospace'
        fontWeight={700}
        style={{ userSelect: 'none' }}
      >
        {skill.level}%
      </text>
      {/* Name label */}
      <text
        textAnchor="middle"
        y={radius + 16}
        fontSize={10}
        fill={isSelected ? '#F0F6FF' : 'rgba(240,246,255,0.7)'}
        fontFamily='"JetBrains Mono", monospace'
        fontWeight={isSelected ? 700 : 400}
        style={{ userSelect: 'none', transition: 'fill 0.2s' }}
      >
        {skill.name}
      </text>
    </g>
  );
}

function hexToRgb(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return '0,180,255';
  return `${parseInt(result[1], 16)},${parseInt(result[2], 16)},${parseInt(result[3], 16)}`;
}

export default function SkillMapClient() {
  const { t } = useLanguage();
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [containerSize, setContainerSize] = useState({ width: 800, height: 500 });
  const containerRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const update = () => {
      if (containerRef.current) {
        setContainerSize({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight,
        });
      }
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const filteredSkills = activeCategory === 'all'
    ? SKILLS
    : SKILLS.filter(s => s.category === activeCategory);

  const connectedIds = selectedSkill ? selectedSkill.connections : [];

  const getConnectionPath = (from: Skill, to: Skill) => {
    const x1 = (from.x / 100) * containerSize.width;
    const y1 = (from.y / 100) * containerSize.height;
    const x2 = (to.x / 100) * containerSize.width;
    const y2 = (to.y / 100) * containerSize.height;
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2 - 30;
    return `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`;
  };

  const categories = [
    { id: 'all', label: 'All Skills', color: '#00B4FF' },
    { id: 'frontend', label: t('skillmap.category.frontend', 'Frontend'), color: CATEGORY_COLORS.frontend },
    { id: 'backend', label: t('skillmap.category.backend', 'Backend'), color: CATEGORY_COLORS.backend },
    { id: 'tools', label: t('skillmap.category.tools', 'Tools'), color: CATEGORY_COLORS.tools },
    { id: 'concepts', label: t('skillmap.category.concepts', 'Concepts'), color: CATEGORY_COLORS.concepts },
  ];

  if (!mounted) return null;

  return (
    <>
      <Sidebar />
      <div style={{ background: 'var(--bg, #05070F)', minHeight: '100vh', color: '#F0F6FF' }}>
        <style>{`
          @keyframes pulse-ring {
            0%, 100% { transform: scale(1); opacity: 0.3; }
            50% { transform: scale(1.1); opacity: 0.5; }
          }
          @keyframes reveal-up {
            from { opacity: 0; transform: translateY(24px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .skill-reveal { animation: reveal-up 0.6s cubic-bezier(0.16,1,0.3,1) both; }
          .skill-card-hover:hover { background: rgba(0,180,255,0.08) !important; border-color: rgba(0,180,255,0.3) !important; }
          .cat-btn:hover { background: rgba(0,180,255,0.1) !important; }
        `}</style>

        <main style={{ maxWidth: 1200, margin: '0 auto', padding: '80px 24px 60px' }}>
          {/* Header */}
          <div className="skill-reveal" style={{ marginBottom: 48 }}>
            <div style={{
              fontFamily: '"JetBrains Mono", monospace', fontSize: 11,
              color: 'rgba(0,180,255,0.6)', letterSpacing: '0.25em',
              marginBottom: 12,
            }}>
              {t('skillmap.tag', 'skill_map.interactive')}
            </div>
            <h1 style={{
              fontFamily: '"Space Grotesk", sans-serif',
              fontSize: 'clamp(32px, 5vw, 52px)',
              fontWeight: 800, letterSpacing: '-0.03em',
              color: '#F0F6FF', marginBottom: 12,
            }}>
              {t('skillmap.title', 'Skill Map')}
            </h1>
            <p style={{ color: 'rgba(240,246,255,0.5)', fontSize: 16, maxWidth: 500 }}>
              {t('skillmap.subtitle', 'Interactive visualization of technical skills')}
            </p>
          </div>

          {/* Category filters */}
          <div className="skill-reveal" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 32, animationDelay: '0.1s' }}>
            {categories.map(cat => (
              <button
                key={cat.id}
                className="cat-btn"
                onClick={() => setActiveCategory(cat.id)}
                style={{
                  padding: '7px 16px',
                  background: activeCategory === cat.id ? `rgba(${hexToRgb(cat.color)}, 0.15)` : 'rgba(240,246,255,0.04)',
                  border: `1px solid ${activeCategory === cat.id ? cat.color : 'rgba(240,246,255,0.1)'}`,
                  borderRadius: 6,
                  color: activeCategory === cat.id ? cat.color : 'rgba(240,246,255,0.5)',
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: 11, letterSpacing: '0.08em',
                  cursor: 'pointer', transition: 'all 0.2s',
                }}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Main layout */}
          <div style={{ display: 'grid', gridTemplateColumns: selectedSkill ? '1fr 340px' : '1fr', gap: 24, alignItems: 'start' }}>
            {/* SVG Graph */}
            <div
              ref={containerRef}
              className="skill-reveal"
              style={{
                background: 'rgba(0,180,255,0.02)',
                border: '1px solid rgba(0,180,255,0.1)',
                borderRadius: 16,
                height: 520,
                position: 'relative',
                overflow: 'hidden',
                animationDelay: '0.15s',
              }}
            >
              {/* Grid background */}
              <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
                <defs>
                  <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(0,180,255,0.04)" strokeWidth="1" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid)" />
              </svg>

              {/* Hint text */}
              {!selectedSkill && (
                <div style={{
                  position: 'absolute', bottom: 16, left: '50%', transform: 'translateX(-50%)',
                  fontFamily: '"JetBrains Mono", monospace', fontSize: 10,
                  color: 'rgba(0,180,255,0.3)', letterSpacing: '0.15em',
                  pointerEvents: 'none',
                }}>
                  {t('skillmap.click', 'Click a skill to explore')}
                </div>
              )}

              <svg
                width={containerSize.width}
                height={containerSize.height}
                style={{ position: 'absolute', inset: 0 }}
              >
                {/* Connection lines */}
                {selectedSkill && selectedSkill.connections.map(connId => {
                  const connSkill = SKILLS.find(s => s.id === connId);
                  if (!connSkill) return null;
                  return (
                    <path
                      key={connId}
                      d={getConnectionPath(selectedSkill, connSkill)}
                      fill="none"
                      stroke={selectedSkill.color}
                      strokeWidth={1.5}
                      opacity={0.4}
                      strokeDasharray="6 4"
                    />
                  );
                })}

                {/* Skill nodes */}
                {filteredSkills.map(skill => (
                  <SkillNode
                    key={skill.id}
                    skill={skill}
                    isSelected={selectedSkill?.id === skill.id}
                    isConnected={connectedIds.includes(skill.id)}
                    onClick={() => setSelectedSkill(selectedSkill?.id === skill.id ? null : skill)}
                    containerWidth={containerSize.width}
                    containerHeight={containerSize.height}
                  />
                ))}
              </svg>
            </div>

            {/* Skill Detail Panel */}
            {selectedSkill && (
              <div
                className="skill-reveal"
                style={{
                  background: 'rgba(5,7,15,0.98)',
                  border: `1px solid ${selectedSkill.color}30`,
                  borderRadius: 16,
                  padding: 28,
                  position: 'sticky',
                  top: 24,
                  animationDelay: '0s',
                }}
              >
                {/* Close */}
                <button
                  onClick={() => setSelectedSkill(null)}
                  style={{
                    position: 'absolute', top: 16, right: 16,
                    width: 28, height: 28, borderRadius: 6,
                    background: 'rgba(240,246,255,0.05)',
                    border: '1px solid rgba(240,246,255,0.1)',
                    color: 'rgba(240,246,255,0.4)',
                    cursor: 'pointer', fontSize: 12,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}
                >✕</button>

                {/* Skill header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20 }}>
                  <div style={{
                    width: 52, height: 52, borderRadius: 12,
                    background: `rgba(${hexToRgb(selectedSkill.color)}, 0.1)`,
                    border: `2px solid ${selectedSkill.color}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 22, color: selectedSkill.color,
                    boxShadow: `0 0 20px rgba(${hexToRgb(selectedSkill.color)}, 0.3)`,
                  }}>
                    {selectedSkill.icon}
                  </div>
                  <div>
                    <div style={{ fontFamily: '"Space Grotesk", sans-serif', fontSize: 20, fontWeight: 700, color: '#F0F6FF' }}>
                      {selectedSkill.name}
                    </div>
                    <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 10, color: selectedSkill.color, letterSpacing: '0.1em' }}>
                      {t('skillmap.level', 'Level')} {selectedSkill.level}% · {t(`skillmap.category.${selectedSkill.category}`, selectedSkill.category)}
                    </div>
                  </div>
                </div>

                {/* Level bar */}
                <div style={{ marginBottom: 20 }}>
                  <div style={{ height: 4, background: 'rgba(240,246,255,0.06)', borderRadius: 2, overflow: 'hidden' }}>
                    <div style={{
                      height: '100%', width: `${selectedSkill.level}%`,
                      background: `linear-gradient(90deg, ${selectedSkill.color}, ${selectedSkill.color}88)`,
                      borderRadius: 2,
                      boxShadow: `0 0 8px ${selectedSkill.color}60`,
                      transition: 'width 0.8s cubic-bezier(0.16,1,0.3,1)',
                    }} />
                  </div>
                </div>

                {/* Details */}
                {[
                  { key: 'skillmap.known', label: t('skillmap.known', 'What I Know'), value: selectedSkill.known },
                  { key: 'skillmap.used', label: t('skillmap.used', "How I've Used It"), value: selectedSkill.used },
                  { key: 'skillmap.improving', label: t('skillmap.improving', 'Still Improving'), value: selectedSkill.improving },
                ].map(item => (
                  <div key={item.key} style={{ marginBottom: 16 }}>
                    <div style={{
                      fontFamily: '"JetBrains Mono", monospace', fontSize: 9,
                      color: 'rgba(0,180,255,0.5)', letterSpacing: '0.2em',
                      marginBottom: 6, textTransform: 'uppercase',
                    }}>
                      {item.label}
                    </div>
                    <p style={{ fontSize: 13, color: 'rgba(240,246,255,0.7)', lineHeight: 1.6, margin: 0 }}>
                      {item.value}
                    </p>
                  </div>
                ))}

                {/* Projects */}
                <div style={{ marginBottom: 16 }}>
                  <div style={{
                    fontFamily: '"JetBrains Mono", monospace', fontSize: 9,
                    color: 'rgba(0,180,255,0.5)', letterSpacing: '0.2em',
                    marginBottom: 8, textTransform: 'uppercase',
                  }}>
                    {t('skillmap.projects', 'In Projects')}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {selectedSkill.projects.map(p => (
                      <span key={p} style={{
                        padding: '3px 10px',
                        background: `rgba(${hexToRgb(selectedSkill.color)}, 0.08)`,
                        border: `1px solid rgba(${hexToRgb(selectedSkill.color)}, 0.2)`,
                        borderRadius: 4,
                        fontFamily: '"JetBrains Mono", monospace',
                        fontSize: 10, color: selectedSkill.color,
                      }}>
                        {p}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Connected skills */}
                {selectedSkill.connections.length > 0 && (
                  <div>
                    <div style={{
                      fontFamily: '"JetBrains Mono", monospace', fontSize: 9,
                      color: 'rgba(0,180,255,0.5)', letterSpacing: '0.2em',
                      marginBottom: 8, textTransform: 'uppercase',
                    }}>
                      {t('skillmap.connections', 'Connected Skills')}
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {selectedSkill.connections.map(connId => {
                        const conn = SKILLS.find(s => s.id === connId);
                        if (!conn) return null;
                        return (
                          <button
                            key={connId}
                            onClick={() => setSelectedSkill(conn)}
                            style={{
                              padding: '3px 10px',
                              background: 'rgba(240,246,255,0.04)',
                              border: '1px solid rgba(240,246,255,0.1)',
                              borderRadius: 4,
                              fontFamily: '"JetBrains Mono", monospace',
                              fontSize: 10, color: 'rgba(240,246,255,0.6)',
                              cursor: 'pointer', transition: 'all 0.2s',
                            }}
                          >
                            {conn.icon} {conn.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Stats row */}
          <div className="skill-reveal" style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: 16, marginTop: 40, animationDelay: '0.25s',
          }}>
            {categories.slice(1).map(cat => {
              const catSkills = SKILLS.filter(s => s.category === cat.id);
              const avgLevel = Math.round(catSkills.reduce((a, s) => a + s.level, 0) / catSkills.length);
              return (
                <div
                  key={cat.id}
                  className="skill-card-hover"
                  style={{
                    background: 'rgba(240,246,255,0.02)',
                    border: '1px solid rgba(240,246,255,0.06)',
                    borderRadius: 12, padding: '20px',
                    transition: 'all 0.2s', cursor: 'pointer',
                  }}
                  onClick={() => setActiveCategory(cat.id)}
                >
                  <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 10, color: cat.color, letterSpacing: '0.15em', marginBottom: 8 }}>
                    {cat.label.toUpperCase()}
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 800, color: '#F0F6FF', fontFamily: '"Space Grotesk", sans-serif' }}>
                    {avgLevel}%
                  </div>
                  <div style={{ fontSize: 12, color: 'rgba(240,246,255,0.4)', marginTop: 4 }}>
                    avg · {catSkills.length} skills
                  </div>
                  <div style={{ height: 3, background: 'rgba(240,246,255,0.06)', borderRadius: 2, marginTop: 12, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${avgLevel}%`, background: cat.color, borderRadius: 2 }} />
                  </div>
                </div>
              );
            })}
          </div>
        </main>

        <Footer />
      </div>
      <AIAssistant currentSection="/skill-map" />
    </>
  );
}
