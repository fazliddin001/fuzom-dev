'use client';
import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Sidebar from '@/components/Sidebar';
import Footer from '@/components/Footer';
import { useLanguage } from '@/contexts/LanguageContext';

interface SkillNode {
  id: string;
  name: string;
  level: number;
  category: 'frontend' | 'backend' | 'tools' | 'ai' | 'design';
  color: string;
  x: number;
  y: number;
  connections: string[];
  desc: string;
}

const skillNodes: SkillNode[] = [
  { id: 'html', name: 'HTML', level: 92, category: 'frontend', color: '#E34F26', x: 20, y: 30, connections: ['css', 'js'], desc: 'Semantic markup, accessibility, SEO structure' },
  { id: 'css', name: 'CSS', level: 90, category: 'frontend', color: '#1572B6', x: 35, y: 20, connections: ['html', 'tailwind', 'animations'], desc: 'Flexbox, Grid, animations, responsive design' },
  { id: 'js', name: 'JavaScript', level: 84, category: 'frontend', color: '#F7DF1E', x: 50, y: 35, connections: ['html', 'react', 'node', 'canvas'], desc: 'ES2024, async/await, closures, DOM manipulation' },
  { id: 'ts', name: 'TypeScript', level: 78, category: 'frontend', color: '#3178C6', x: 65, y: 25, connections: ['js', 'react', 'nextjs'], desc: 'Type safety, generics, utility types' },
  { id: 'react', name: 'React', level: 85, category: 'frontend', color: '#61DAFB', x: 50, y: 55, connections: ['js', 'ts', 'nextjs'], desc: 'Hooks, context, custom hooks, performance' },
  { id: 'nextjs', name: 'Next.js', level: 82, category: 'frontend', color: '#E8F4FF', x: 70, y: 50, connections: ['react', 'ts', 'supabase'], desc: 'App Router, SSR, SSG, API routes, middleware' },
  { id: 'tailwind', name: 'Tailwind', level: 88, category: 'design', color: '#06B6D4', x: 30, y: 45, connections: ['css', 'react'], desc: 'Utility-first CSS, responsive design, dark mode' },
  { id: 'animations', name: 'Animations', level: 80, category: 'design', color: '#A78BFA', x: 20, y: 60, connections: ['css', 'canvas', 'js'], desc: 'CSS animations, Canvas API, motion design' },
  { id: 'canvas', name: 'Canvas API', level: 72, category: 'frontend', color: '#FF6B35', x: 35, y: 72, connections: ['js', 'animations'], desc: 'Particle systems, physics, pixel manipulation' },
  { id: 'node', name: 'Node.js', level: 68, category: 'backend', color: '#68D391', x: 65, y: 70, connections: ['js', 'supabase', 'apis'], desc: 'REST APIs, middleware, server-side logic' },
  { id: 'supabase', name: 'Supabase', level: 75, category: 'backend', color: '#3ECF8E', x: 80, y: 65, connections: ['node', 'nextjs', 'postgres'], desc: 'Auth, real-time, storage, RLS policies' },
  { id: 'postgres', name: 'PostgreSQL', level: 65, category: 'backend', color: '#336791', x: 85, y: 80, connections: ['supabase'], desc: 'Schema design, queries, indexes, migrations' },
  { id: 'apis', name: 'REST APIs', level: 78, category: 'backend', color: '#FF6B6B', x: 75, y: 38, connections: ['node', 'js', 'openai'], desc: 'API design, fetch, error handling, auth' },
  { id: 'openai', name: 'OpenAI API', level: 72, category: 'ai', color: '#A78BFA', x: 85, y: 20, connections: ['apis', 'nextjs'], desc: 'GPT-4, streaming, prompt engineering, RAG' },
  { id: 'git', name: 'Git', level: 75, category: 'tools', color: '#F05032', x: 15, y: 80, connections: ['node'], desc: 'Version control, branching, collaborative workflow' },
];

const categoryColors = {
  frontend: '#00B4FF',
  backend: '#68D391',
  tools: '#F05032',
  ai: '#A78BFA',
  design: '#FFB800',
};

const categoryLabels = {
  frontend: 'Frontend',
  backend: 'Backend',
  tools: 'Tools',
  ai: 'AI / APIs',
  design: 'Design',
};

function SkillMap() {
  const svgRef = useRef<SVGSVGElement>(null);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [dimensions, setDimensions] = useState({ w: 800, h: 400 });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () => {
      if (containerRef.current) {
        setDimensions({ w: containerRef.current.offsetWidth, h: Math.max(320, containerRef.current.offsetWidth * 0.5) });
      }
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const getNodePos = (node: SkillNode) => ({
    x: (node.x / 100) * dimensions.w,
    y: (node.y / 100) * dimensions.h,
  });

  const activeNode = selectedNode ? skillNodes.find(n => n.id === selectedNode) : hoveredNode ? skillNodes.find(n => n.id === hoveredNode) : null;
  const highlightedIds = activeNode ? [activeNode.id, ...activeNode.connections] : [];

  return (
    <div ref={containerRef} style={{ position: 'relative', width: '100%' }}>
      <svg
        ref={svgRef}
        width={dimensions.w}
        height={dimensions.h}
        style={{ display: 'block', overflow: 'visible' }}
      >
        {/* Connection lines */}
        {skillNodes.map(node =>
          node.connections.map(connId => {
            const conn = skillNodes.find(n => n.id === connId);
            if (!conn) return null;
            const from = getNodePos(node);
            const to = getNodePos(conn);
            const isHighlighted = highlightedIds.includes(node.id) && highlightedIds.includes(connId);
            return (
              <line
                key={`${node.id}-${connId}`}
                x1={from.x} y1={from.y}
                x2={to.x} y2={to.y}
                stroke={isHighlighted ? 'rgba(0,180,255,0.4)' : 'rgba(0,180,255,0.08)'}
                strokeWidth={isHighlighted ? 1.5 : 1}
                style={{ transition: 'stroke 0.25s, stroke-width 0.25s' }}
              />
            );
          })
        )}

        {/* Nodes */}
        {skillNodes.map(node => {
          const pos = getNodePos(node);
          const isActive = highlightedIds.includes(node.id) || highlightedIds.length === 0;
          const isSelected = selectedNode === node.id;
          const r = 6 + (node.level / 100) * 10;
          return (
            <g
              key={node.id}
              transform={`translate(${pos.x}, ${pos.y})`}
              style={{ cursor: 'pointer' }}
              onMouseEnter={() => setHoveredNode(node.id)}
              onMouseLeave={() => setHoveredNode(null)}
              onClick={() => setSelectedNode(selectedNode === node.id ? null : node.id)}
            >
              {/* Glow ring */}
              {(isSelected || hoveredNode === node.id) && (
                <circle
                  r={r + 6}
                  fill="none"
                  stroke={node.color}
                  strokeWidth={1}
                  opacity={0.3}
                  style={{ animation: 'glow-pulse 2s ease-in-out infinite' }}
                />
              )}
              {/* Node circle */}
              <circle
                r={r}
                fill={isActive ? `${node.color}22` : 'rgba(0,180,255,0.03)'}
                stroke={isActive ? node.color : 'rgba(0,180,255,0.12)'}
                strokeWidth={isSelected ? 2 : 1.5}
                style={{ transition: 'all 0.25s' }}
              />
              {/* Label */}
              <text
                y={r + 14}
                textAnchor="middle"
                style={{
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: 9,
                  fill: isActive ? 'rgba(232,244,255,0.8)' : 'rgba(232,244,255,0.25)',
                  letterSpacing: '0.05em',
                  transition: 'fill 0.25s',
                  pointerEvents: 'none',
                  userSelect: 'none',
                }}
              >
                {node.name}
              </text>
              {/* Level text inside node */}
              <text
                textAnchor="middle"
                dominantBaseline="central"
                style={{
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: 7,
                  fill: isActive ? node.color : 'rgba(0,180,255,0.2)',
                  fontWeight: 700,
                  transition: 'fill 0.25s',
                  pointerEvents: 'none',
                  userSelect: 'none',
                }}
              >
                {node.level}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Active node detail */}
      {activeNode && (
        <div style={{
          position: 'absolute', top: 12, right: 12,
          background: 'rgba(5,8,18,0.95)',
          border: `1px solid ${activeNode.color}40`,
          borderRadius: 10, padding: '14px 18px',
          maxWidth: 220,
          backdropFilter: 'blur(16px)',
          boxShadow: `0 0 24px ${activeNode.color}15`,
          animation: 'lang-dropdown-in 0.2s cubic-bezier(0.16,1,0.3,1) both',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: activeNode.color, boxShadow: `0 0 8px ${activeNode.color}` }} />
            <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 12, fontWeight: 700, color: '#E8F4FF' }}>{activeNode.name}</span>
          </div>
          <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: categoryColors[activeNode.category], letterSpacing: '0.15em', marginBottom: 8 }}>
            {categoryLabels[activeNode.category].toUpperCase()} · {activeNode.level}%
          </div>
          <p style={{ fontSize: 11, color: 'rgba(232,244,255,0.55)', lineHeight: 1.6 }}>{activeNode.desc}</p>
          {activeNode.connections.length > 0 && (
            <div style={{ marginTop: 10, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              {activeNode.connections.map(cid => {
                const cn = skillNodes.find(n => n.id === cid);
                return cn ? (
                  <span key={cid} style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 8, padding: '2px 6px', background: `${cn.color}15`, border: `1px solid ${cn.color}30`, borderRadius: 3, color: cn.color }}>
                    {cn.name}
                  </span>
                ) : null;
              })}
            </div>
          )}
        </div>
      )}

      {/* Legend */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 16 }}>
        {Object.entries(categoryColors).map(([cat, color]) => (
          <div key={cat} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: color }} />
            <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: 'rgba(232,244,255,0.4)', letterSpacing: '0.1em' }}>
              {categoryLabels[cat as keyof typeof categoryLabels]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

interface Goal {
  id: number;
  titleKey: string;
  descKey: string;
  timeline: string;
  status: 'in-progress' | 'planned' | 'vision';
  icon: string;
  color: string;
  tags: string[];
  detailPoints: string[];
  relatedLinks: { label: string; href: string }[];
}

const goals: Goal[] = [
  {
    id: 1, titleKey: 'future.goal.1.title', descKey: 'future.goal.1.desc',
    timeline: '2025', status: 'in-progress', icon: '⚡', color: '#00B4FF',
    tags: ['Next.js', 'PostgreSQL', 'Docker', 'CI/CD'],
    detailPoints: [
      'Build production-grade apps that handle real users and real data',
      'Master deployment pipelines: Docker, CI/CD, monitoring',
      'Deep dive into database design and query optimization',
      'Learn system design patterns for scalable architecture',
    ],
    relatedLinks: [{ label: 'View Projects →', href: '/projects' }, { label: 'Developer Journey →', href: '/developer-journey' }],
  },
  {
    id: 2, titleKey: 'future.goal.2.title', descKey: 'future.goal.2.desc',
    timeline: '2025–2026', status: 'in-progress', icon: '🤖', color: '#A78BFA',
    tags: ['OpenAI', 'LangChain', 'Vector DBs', 'RAG'],
    detailPoints: [
      'Build AI products that solve real problems, not just demos',
      'Explore RAG systems for knowledge-grounded AI responses',
      'Experiment with fine-tuning and custom model behavior',
      'This platform itself is the first AI-powered product',
    ],
    relatedLinks: [{ label: 'Experiments Lab →', href: '/experiments' }, { label: 'View Projects →', href: '/projects' }],
  },
  {
    id: 3, titleKey: 'future.goal.3.title', descKey: 'future.goal.3.desc',
    timeline: '2026', status: 'planned', icon: '🚀', color: '#68D391',
    tags: ['SaaS', 'Stripe', 'Marketing', 'Growth'],
    detailPoints: [
      'Take an idea from zero to paying customers',
      'Learn product thinking: what do people actually want?',
      'Handle the business side: pricing, marketing, support',
      'Ship fast, iterate based on real user feedback',
    ],
    relatedLinks: [{ label: 'Future Vision →', href: '/future-vision' }, { label: 'Contact →', href: '/contact' }],
  },
  {
    id: 4, titleKey: 'future.goal.4.title', descKey: 'future.goal.4.desc',
    timeline: '2025', status: 'planned', icon: '🌐', color: '#FFB800',
    tags: ['GitHub', 'Open Source', 'Community'],
    detailPoints: [
      'Start with small bug fixes and documentation improvements',
      'Build up to maintaining a library others use',
      'Give back to the ecosystem that taught me everything',
      'Learn from code review and community feedback',
    ],
    relatedLinks: [{ label: 'Developer Journey →', href: '/developer-journey' }, { label: 'Projects →', href: '/projects' }],
  },
  {
    id: 5, titleKey: 'future.goal.5.title', descKey: 'future.goal.5.desc',
    timeline: '2026', status: 'planned', icon: '🏗️', color: '#F687B3',
    tags: ['System Design', 'Microservices', 'Redis', 'Kafka'],
    detailPoints: [
      'Understand distributed systems and their trade-offs',
      'Learn event-driven architecture and message queues',
      'Study caching strategies and performance at scale',
      'Think beyond the feature — understand the infrastructure',
    ],
    relatedLinks: [{ label: 'Experiments Lab →', href: '/experiments' }],
  },
  {
    id: 6, titleKey: 'future.goal.6.title', descKey: 'future.goal.6.desc',
    timeline: '2025–2027', status: 'vision', icon: '🌱', color: '#FC8181',
    tags: ['Content', 'YouTube', 'Blog', 'Community'],
    detailPoints: [
      'Share the honest learning journey publicly',
      'Create content that helps other self-taught developers',
      'Build a community around transparent developer education',
      'Document mistakes and lessons as they happen',
    ],
    relatedLinks: [{ label: 'Mistakes & Lessons →', href: '/mistakes-lessons' }, { label: 'Contact →', href: '/contact' }],
  },
];

const goalFallbacks: Record<string, string> = {
  'future.goal.1.title': 'Master Full-Stack Development',
  'future.goal.1.desc': 'Become proficient in the complete stack — from database design to deployment pipelines. Build production-grade applications that handle real users and real data.',
  'future.goal.2.title': 'Build AI-Powered Products',
  'future.goal.2.desc': 'Create applications that use AI not as a gimmick but as a core feature. Products that genuinely solve problems using LLMs, computer vision, and intelligent automation.',
  'future.goal.3.title': 'Launch a SaaS Product',
  'future.goal.3.desc': 'Take an idea from zero to paying customers. Build something people actually want, handle the business side, and learn what it means to ship a real product.',
  'future.goal.4.title': 'Contribute to Open Source',
  'future.goal.4.desc': 'Give back to the ecosystem that taught me everything. Start with small contributions, build up to maintaining a library that other developers use.',
  'future.goal.5.title': 'Deep Dive into System Design',
  'future.goal.5.desc': 'Understand how large-scale systems work. Distributed systems, microservices, event-driven architecture. Think beyond the feature and understand the infrastructure.',
  'future.goal.6.title': 'Build a Developer Community',
  'future.goal.6.desc': 'Share the journey publicly. Write about what I learn, create content that helps other self-taught developers, and build a community around honest developer education.',
};

const techStack = [
  { name: 'Next.js', level: 85, color: '#E8F4FF' },
  { name: 'TypeScript', level: 80, color: '#3178C6' },
  { name: 'React', level: 90, color: '#61DAFB' },
  { name: 'Supabase', level: 75, color: '#3ECF8E' },
  { name: 'OpenAI API', level: 70, color: '#A78BFA' },
  { name: 'CSS / Tailwind', level: 88, color: '#06B6D4' },
  { name: 'Node.js', level: 72, color: '#68D391' },
  { name: 'PostgreSQL', level: 65, color: '#336791' },
];

function GoalCard({ goal, getText, t, idx }: { goal: Goal; getText: (k: string) => string; t: (k: string, fb?: string) => string; idx: number }) {
  const [expanded, setExpanded] = useState(false);

  const statusConfig = {
    'in-progress': { labelKey: 'future.status.inprogress', color: '#00B4FF', bg: 'rgba(0,180,255,0.08)', border: 'rgba(0,180,255,0.2)', label: 'IN PROGRESS' },
    'planned': { labelKey: 'future.status.planned', color: '#FFB800', bg: 'rgba(255,184,0,0.08)', border: 'rgba(255,184,0,0.2)', label: 'PLANNED' },
    'vision': { labelKey: 'future.status.vision', color: '#A78BFA', bg: 'rgba(167,139,250,0.08)', border: 'rgba(167,139,250,0.2)', label: 'VISION' },
  };

  const status = statusConfig[goal.status];

  return (
    <div
      className="reveal card-premium"
      style={{
        padding: 28,
        animationDelay: `${idx * 0.05}s`,
        cursor: 'pointer',
      }}
      onClick={() => setExpanded(!expanded)}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 44, height: 44, borderRadius: 8, background: `${goal.color}15`, border: `1px solid ${goal.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>
            {goal.icon}
          </div>
          <div>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: '#E8F4FF', marginBottom: 4, fontFamily: '"JetBrains Mono", monospace' }}>
              {getText(goal.titleKey)}
            </h3>
            <span style={{ fontSize: 9, padding: '2px 8px', background: status.bg, border: `1px solid ${status.border}`, borderRadius: 2, color: status.color, letterSpacing: '0.15em' }}>
              {t(status.labelKey, status.label)}
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
          <span style={{ fontSize: 10, color: 'rgba(232,244,255,0.3)', letterSpacing: '0.05em', whiteSpace: 'nowrap' }}>{goal.timeline}</span>
          <span style={{ fontSize: 12, color: 'rgba(0,180,255,0.4)', transition: 'transform 0.25s', display: 'inline-block', transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)' }}>▾</span>
        </div>
      </div>

      <p style={{ fontSize: 13, color: 'rgba(232,244,255,0.6)', lineHeight: 1.7, marginBottom: 14 }}>{getText(goal.descKey)}</p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: expanded ? 16 : 0 }}>
        {goal.tags.map(tag => (
          <span key={tag} style={{ fontSize: 9, padding: '3px 8px', background: `${goal.color}08`, border: `1px solid ${goal.color}20`, borderRadius: 2, color: goal.color, letterSpacing: '0.1em' }}>
            {tag}
          </span>
        ))}
      </div>

      {/* Expanded detail */}
      {expanded && (
        <div style={{ borderTop: `1px solid ${goal.color}15`, paddingTop: 16, animation: 'stagger-in 0.3s cubic-bezier(0.16,1,0.3,1) both' }}>
          <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: 'rgba(0,180,255,0.4)', letterSpacing: '0.2em', marginBottom: 10 }}>
            DETAIL POINTS
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
            {goal.detailPoints.map((point, i) => (
              <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <span style={{ color: goal.color, fontSize: 10, marginTop: 3, flexShrink: 0 }}>▸</span>
                <span style={{ fontSize: 12, color: 'rgba(232,244,255,0.65)', lineHeight: 1.6 }}>{point}</span>
              </div>
            ))}
          </div>
          {goal.relatedLinks.length > 0 && (
            <div>
              <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: 'rgba(0,180,255,0.4)', letterSpacing: '0.2em', marginBottom: 8 }}>
                RELATED
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {goal.relatedLinks.map(link => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="related-chip"
                    onClick={e => e.stopPropagation()}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function FutureVisionClient() {
  const { t } = useLanguage();
  const skillBarsRef = useRef<HTMLDivElement>(null);
  const filledRef = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) e.target.classList.add('visible');
      }),
      { threshold: 0.1 }
    );
    document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach((el) => observer.observe(el));

    const barObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting && !filledRef.current) {
            filledRef.current = true;
            document.querySelectorAll<HTMLElement>('.skill-bar-fill').forEach((bar) => {
              const width = bar.getAttribute('data-width') || '0';
              bar.style.width = `${width}%`;
            });
          }
        });
      },
      { threshold: 0.3 }
    );
    if (skillBarsRef.current) barObserver.observe(skillBarsRef.current);

    return () => { observer.disconnect(); barObserver.disconnect(); };
  }, []);

  const getText = (key: string) => t(key, goalFallbacks[key] || key);

  return (
    <div className="page-enter" style={{ background: 'var(--bg)', minHeight: '100vh' }}>
      <Sidebar />

      {/* Hero */}
      <section style={{ paddingTop: 120, paddingBottom: 60, textAlign: 'center', position: 'relative' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(ellipse at center top, rgba(167,139,250,0.08) 0%, transparent 60%)', pointerEvents: 'none' }} />
        <div style={{ maxWidth: 800, margin: '0 auto', padding: '0 32px', position: 'relative' }}>
          <div className="section-tag reveal" style={{ justifyContent: 'center', marginBottom: 20 }}>
            {t('future.tag', 'future_vision.config')}
          </div>
          <h1 className="reveal" style={{ fontSize: 'clamp(2rem, 6vw, 3.5rem)', fontWeight: 800, color: '#E8F4FF', lineHeight: 1.1, marginBottom: 20, fontFamily: '"JetBrains Mono", monospace' }}>
            {t('future.heading', "Where I'm")}<br />
            <span style={{ background: 'linear-gradient(135deg, #00B4FF, #A78BFA)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              {t('future.heading2', 'Heading Next')}
            </span>
          </h1>
          <p className="reveal" style={{ fontSize: 16, color: 'rgba(232,244,255,0.5)', lineHeight: 1.7, maxWidth: 560, margin: '0 auto' }}>
            {t('future.desc', 'A roadmap of goals, experiments, and ideas — honest about where I am and ambitious about where I\'m going.')}
          </p>
        </div>
      </section>

      {/* Goals */}
      <section style={{ maxWidth: 1100, margin: '0 auto', padding: '0 32px 80px' }}>
        <div className="reveal" style={{ marginBottom: 40 }}>
          <div className="section-tag">{t('future.goals.tag', 'goals_and_roadmap')}</div>
          <p style={{ marginTop: 12, fontSize: 13, color: 'rgba(232,244,255,0.35)', fontFamily: '"JetBrains Mono", monospace' }}>
            // Click any goal to expand details and related content
          </p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 20 }}>
          {goals.map((goal, idx) => (
            <GoalCard key={goal.id} goal={goal} getText={getText} t={t} idx={idx} />
          ))}
        </div>
      </section>

      {/* Interactive Skill Map */}
      <section style={{ maxWidth: 1100, margin: '0 auto', padding: '0 32px 80px' }}>
        <div className="reveal" style={{ marginBottom: 32 }}>
          <div className="section-tag">{t('future.skillmap.tag', 'interactive_skill_map')}</div>
          <h2 style={{ marginTop: 16, fontSize: 'clamp(1.3rem, 3vw, 2rem)', fontWeight: 700, color: '#E8F4FF', fontFamily: '"JetBrains Mono", monospace' }}>
            {t('future.skillmap.title', 'Skill Constellation')}
          </h2>
          <p style={{ marginTop: 8, fontSize: 13, color: 'rgba(232,244,255,0.4)', lineHeight: 1.7, maxWidth: 560 }}>
            {t('future.skillmap.desc', 'Hover or click any node to explore skills and their connections. Node size = proficiency level.')}
          </p>
        </div>
        <div className="reveal" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16, padding: '28px 24px' }}>
          <SkillMap />
        </div>
      </section>

      {/* Current skill levels */}
      <section ref={skillBarsRef} style={{ maxWidth: 1100, margin: '0 auto', padding: '0 32px 80px' }}>
        <div className="reveal" style={{ marginBottom: 40 }}>
          <div className="section-tag">{t('future.skills.tag', 'current_skill_levels')}</div>
        </div>
        <div className="reveal" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: 32 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
            {techStack.map((skill, i) => (
              <div key={skill.name}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 12, color: 'rgba(232,244,255,0.8)' }}>{skill.name}</span>
                  <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 11, color: skill.color }}>{skill.level}%</span>
                </div>
                <div style={{ height: 4, background: 'rgba(255,255,255,0.05)', borderRadius: 2, overflow: 'hidden' }}>
                  <div
                    className="skill-bar-fill"
                    data-width={skill.level}
                    style={{
                      height: '100%', width: 0,
                      background: `linear-gradient(90deg, ${skill.color}, ${skill.color}99)`,
                      borderRadius: 2,
                      boxShadow: `0 0 8px ${skill.color}66`,
                      transition: `width 1.2s cubic-bezier(0.22,1,0.36,1) ${i * 0.08}s`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Thinking Room / Idea Space */}
      <section style={{ maxWidth: 1100, margin: '0 auto', padding: '0 32px 80px' }}>
        <div className="reveal" style={{ marginBottom: 32 }}>
          <div className="section-tag">{t('future.thinking.tag', 'thinking_room')}</div>
          <h2 style={{ marginTop: 16, fontSize: 'clamp(1.3rem, 3vw, 2rem)', fontWeight: 700, color: '#E8F4FF', fontFamily: '"JetBrains Mono", monospace' }}>
            {t('future.thinking.title', 'Ideas & Experiments Queue')}
          </h2>
          <p style={{ marginTop: 8, fontSize: 13, color: 'rgba(232,244,255,0.4)', lineHeight: 1.7, maxWidth: 560 }}>
            {t('future.thinking.desc', 'Raw ideas, half-formed thoughts, and experiments waiting to be built.')}
          </p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
          {[
            { idea: 'AI code reviewer that explains WHY, not just what', status: 'queued', color: '#A78BFA', icon: '🤖' },
            { idea: 'Real-time collaborative code editor with AI pair programmer', status: 'thinking', color: '#00B4FF', icon: '⚡' },
            { idea: 'Developer portfolio generator from GitHub activity', status: 'queued', color: '#68D391', icon: '🚀' },
            { idea: 'Visual learning path builder for self-taught developers', status: 'building', color: '#FFB800', icon: '🗺️' },
            { idea: 'Open source component library with animated defaults', status: 'thinking', color: '#F687B3', icon: '🎨' },
            { idea: 'CLI tool that explains error messages in plain English', status: 'queued', color: '#FF6B35', icon: '🔧' },
          ].map((item, i) => (
            <div
              key={i}
              className="reveal card-premium"
              style={{ padding: '20px 22px', animationDelay: `${i * 0.04}s` }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <span style={{ fontSize: 20, flexShrink: 0 }}>{item.icon}</span>
                <div>
                  <p style={{ fontSize: 13, color: 'rgba(232,244,255,0.75)', lineHeight: 1.6, marginBottom: 10 }}>{item.idea}</p>
                  <span style={{
                    fontFamily: '"JetBrains Mono", monospace', fontSize: 9,
                    padding: '2px 8px', borderRadius: 2,
                    background: `${item.color}10`, border: `1px solid ${item.color}25`,
                    color: item.color, letterSpacing: '0.15em',
                  }}>
                    {item.status.toUpperCase()}
                  </span>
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
