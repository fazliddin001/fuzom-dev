'use client';
import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Sidebar from '@/components/Sidebar';
import Footer from '@/components/Footer';
import AppImage from '@/components/ui/AppImage';
import { useLanguage } from '@/contexts/LanguageContext';

interface Project {
  id: string;
  title: string;
  description: string;
  longDesc: string;
  tags: string[];
  image: string;
  imageAlt: string;
  color: string;
  status: 'live' | 'wip' | 'archived';
  year: string;
  span?: 'wide' | 'tall' | 'normal';
  github?: string;
  live?: string;
  techStack: {name: string;role: string;color: string;}[];
  process: string[];
  codeConcepts: string[];
  experiments: string[];
}

const projects: Project[] = [
{
  id: 'p1',
  title: 'DevTrack',
  description: 'Personal project management for developers',
  longDesc: 'A Kanban-style task manager built with Next.js and TypeScript. Features drag-and-drop, dark mode, and local storage persistence.',
  tags: ['Next.js', 'TypeScript', 'Tailwind', 'DnD'],
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_1193fa7c5-1772950527145.png",
  imageAlt: 'Dark kanban board interface with task cards and columns on computer screen',
  color: '#00B4FF',
  status: 'live',
  year: '2025',
  span: 'wide',
  github: 'https://github.com',
  live: 'https://example.com',
  techStack: [
  { name: 'Next.js 14', role: 'Framework & routing', color: '#E8F4FF' },
  { name: 'TypeScript', role: 'Type safety', color: '#3178C6' },
  { name: 'Tailwind CSS', role: 'Styling system', color: '#38BDF8' },
  { name: 'DnD Kit', role: 'Drag and drop', color: '#9F7AEA' },
  { name: 'localStorage', role: 'Data persistence', color: '#68D391' }],

  process: [
  'Started with a simple todo list, realized I needed columns',
  'Researched drag-and-drop libraries — chose DnD Kit for accessibility',
  'Built the board layout with CSS Grid for responsive columns',
  'Added local storage sync to persist state across refreshes',
  'Polished with dark mode and keyboard navigation'],

  codeConcepts: ['React DnD context', 'Optimistic UI updates', 'Custom hooks for board state', 'TypeScript generics for card types'],
  experiments: ['Smooth card animation on drop', 'Column collapse animation', 'Keyboard-only navigation mode']
},
{
  id: 'p2',
  title: 'WeatherNow',
  description: 'Real-time weather with clean UI',
  longDesc: 'My first API integration project. Fetches live weather data and renders animated weather icons based on conditions.',
  tags: ['JavaScript', 'OpenWeather API', 'CSS'],
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_1c65d3bfd-1772098301932.png",
  imageAlt: 'Weather app interface showing sunny forecast with temperature and humidity data',
  color: '#60CFFF',
  status: 'live',
  year: '2024',
  span: 'normal',
  github: 'https://github.com',
  techStack: [
  { name: 'Vanilla JS', role: 'Core logic', color: '#F7DF1E' },
  { name: 'OpenWeather API', role: 'Weather data', color: '#FF6B35' },
  { name: 'CSS Animations', role: 'Weather icons', color: '#38BDF8' },
  { name: 'Geolocation API', role: 'Auto-detect location', color: '#68D391' }],

  process: [
  'First real API project — learned about fetch and async/await',
  'Struggled with CORS initially, learned about API keys',
  'Built animated SVG weather icons from scratch',
  'Added geolocation for automatic city detection'],

  codeConcepts: ['Async/await patterns', 'API key management', 'SVG animation', 'Browser Geolocation API'],
  experiments: ['Animated rain/snow effects', 'Temperature unit toggle', '5-day forecast view']
},
{
  id: 'p3',
  title: 'CodeQuiz',
  description: 'JavaScript quiz app for learners',
  longDesc: 'Interactive quiz platform that tests JS knowledge. Built during my JavaScript learning phase — still use it to review.',
  tags: ['React', 'useState', 'CSS Modules'],
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_1094b4ca1-1764639843654.png",
  imageAlt: 'Quiz interface with multiple choice question about JavaScript on dark background',
  color: '#FFB800',
  status: 'live',
  year: '2024',
  span: 'normal',
  github: 'https://github.com',
  live: 'https://example.com',
  techStack: [
  { name: 'React 18', role: 'UI components', color: '#61DAFB' },
  { name: 'useState/useReducer', role: 'Quiz state machine', color: '#9F7AEA' },
  { name: 'CSS Modules', role: 'Scoped styles', color: '#38BDF8' }],

  process: [
  'Wanted to test my own JS knowledge while building',
  'Designed a state machine for quiz flow (start → question → result)',
  'Added timer with useEffect and setInterval',
  'Built score tracking with localStorage for high scores'],

  codeConcepts: ['State machine pattern', 'Timer with cleanup', 'Score persistence', 'Conditional rendering'],
  experiments: ['Animated progress bar', 'Confetti on perfect score', 'Question shuffle algorithm']
},
{
  id: 'p4',
  title: 'PortfolioV1',
  description: 'My first portfolio — cringe but proud',
  longDesc: 'The first portfolio I ever made. Plain HTML/CSS, terrible design, but I was so proud. Keeping it as a reminder of where I started.',
  tags: ['HTML', 'CSS', 'Vanilla JS'],
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_139b6739e-1772389886459.png",
  imageAlt: 'Simple portfolio website with basic layout and centered text on white background',
  color: '#FF6B35',
  status: 'archived',
  year: '2023',
  span: 'wide',
  github: 'https://github.com',
  techStack: [
  { name: 'HTML5', role: 'Structure', color: '#E34F26' },
  { name: 'CSS3', role: 'Styling (basic)', color: '#1572B6' },
  { name: 'Vanilla JS', role: 'Scroll effects', color: '#F7DF1E' }],

  process: [
  'Week 3 of learning HTML/CSS — decided to make a portfolio',
  'Used inline styles everywhere (I didn\'t know better)',
  'Copy-pasted a lot from tutorials, slowly understood why',
  'Deployed to GitHub Pages — first time seeing my work live'],

  codeConcepts: ['Box model basics', 'Flexbox first steps', 'DOM manipulation', 'Event listeners'],
  experiments: ['Scroll-triggered fade in', 'Typewriter effect', 'Simple contact form']
},
{
  id: 'p5',
  title: 'BlogEngine',
  description: 'Markdown-powered blog with Next.js',
  longDesc: 'A full-featured blog built with Next.js App Router, MDX content, and a custom admin interface. First full-stack project.',
  tags: ['Next.js', 'MDX', 'TypeScript', 'Vercel'],
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_16dd71e2b-1764769826656.png",
  imageAlt: 'Blog post editor interface with markdown preview and dark theme on laptop screen',
  color: '#9F7AEA',
  status: 'wip',
  year: '2025',
  span: 'tall',
  github: 'https://github.com',
  techStack: [
  { name: 'Next.js App Router', role: 'SSG + SSR', color: '#E8F4FF' },
  { name: 'MDX', role: 'Rich content', color: '#F7DF1E' },
  { name: 'TypeScript', role: 'Type safety', color: '#3178C6' },
  { name: 'Vercel', role: 'Deployment + CDN', color: '#E8F4FF' },
  { name: 'Supabase', role: 'Comments + auth', color: '#3ECF8E' }],

  process: [
  'Wanted a blog where I could write about my learning journey',
  'Chose MDX for rich content with React components inside posts',
  'Built custom syntax highlighting with rehype-pretty-code',
  'Added Supabase for comments and view counts',
  'Still adding features — RSS feed, search, newsletter'],

  codeConcepts: ['Static site generation', 'MDX compilation pipeline', 'ISR (Incremental Static Regeneration)', 'Edge functions for dynamic data'],
  experiments: ['Reading time estimator', 'Table of contents generator', 'Code block copy button']
},
{
  id: 'p6',
  title: 'PixelCraft',
  description: 'Browser-based pixel art editor',
  longDesc: 'A canvas-based pixel art editor. Supports custom grid sizes, color palette, undo/redo, and PNG export.',
  tags: ['Canvas API', 'JavaScript', 'CSS Grid'],
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_1ded73a1c-1772735370018.png",
  imageAlt: 'Pixel art editor with grid canvas showing colorful 8-bit character design',
  color: '#FF3B3B',
  status: 'live',
  year: '2025',
  span: 'normal',
  github: 'https://github.com',
  live: 'https://example.com',
  techStack: [
  { name: 'Canvas API', role: 'Drawing engine', color: '#F7DF1E' },
  { name: 'Vanilla JS', role: 'Editor logic', color: '#F7DF1E' },
  { name: 'CSS Grid', role: 'Tool palette', color: '#38BDF8' },
  { name: 'File API', role: 'PNG export', color: '#68D391' }],

  process: [
  'Inspired by classic MS Paint — wanted to build something nostalgic',
  'Learned Canvas API deeply: pixel manipulation, coordinate math',
  'Implemented undo/redo with a command history stack',
  'Added PNG export using canvas.toDataURL()',
  'Built flood fill algorithm from scratch'],

  codeConcepts: ['Canvas pixel manipulation', 'Command pattern for undo/redo', 'Flood fill BFS algorithm', 'File API for export'],
  experiments: ['Animated sprite preview', 'Color palette from image', 'Symmetry drawing mode']
}];


const statusColors = {
  live: '#00B4FF',
  wip: '#FFB800',
  archived: 'rgba(232,244,255,0.3)'
};

type TabType = 'overview' | 'stack' | 'process' | 'concepts';

function ProjectExplorer({ project, onClose }: {project: Project;onClose: () => void;}) {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const { t } = useLanguage();

  const tabs: {id: TabType;labelKey: string;}[] = [
  { id: 'overview', labelKey: 'projects.tab.overview' },
  { id: 'stack', labelKey: 'projects.tab.tech' },
  { id: 'process', labelKey: 'projects.tab.process' },
  { id: 'concepts', labelKey: 'projects.tab.concepts' }];


  const statusLabels = {
    live: `● ${t('projects.status.live', 'LIVE')}`,
    wip: `◐ ${t('projects.status.wip', 'WIP')}`,
    archived: `○ ${t('projects.status.archived', 'ARCHIVED')}`
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        background: 'rgba(3,6,16,0.92)',
        backdropFilter: 'blur(8px)'
      }}
      onClick={onClose}>

      <div
        style={{
          background: '#060D1A',
          border: `1px solid ${project.color}33`,
          borderRadius: 12,
          width: '100%',
          maxWidth: 780,
          maxHeight: '90vh',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: `0 0 60px ${project.color}15, 0 20px 60px rgba(0,0,0,0.6)`
        }}
        onClick={(e) => e.stopPropagation()}>

        {/* Explorer header */}
        <div style={{
          padding: '16px 20px',
          borderBottom: `1px solid ${project.color}22`,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          background: `${project.color}08`
        }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: project.color, boxShadow: `0 0 8px ${project.color}` }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 14, fontWeight: 700, color: '#E8F4FF' }}>{project.title}</div>
            <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: 'rgba(0,180,255,0.5)', letterSpacing: '0.1em', marginTop: 2 }}>project_explorer.exe · {project.year}</div>
          </div>
          <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: statusColors[project.status], padding: '3px 8px', border: `1px solid ${statusColors[project.status]}44`, borderRadius: 3 }}>
            {statusLabels[project.status]}
          </div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 4, color: 'rgba(232,244,255,0.5)', cursor: 'pointer', padding: '4px 10px', fontFamily: '"JetBrains Mono", monospace', fontSize: 12 }}>
            {t('projects.close', '✕')}</button>
        </div>

        {/* Tab bar */}
        <div style={{ display: 'flex', borderBottom: '1px solid rgba(0,180,255,0.1)', background: 'rgba(0,0,0,0.2)' }}>
          {tabs.map((tab) =>
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '10px 20px',
              background: 'none',
              border: 'none',
              borderBottom: activeTab === tab.id ? `2px solid ${project.color}` : '2px solid transparent',
              color: activeTab === tab.id ? project.color : 'rgba(232,244,255,0.4)',
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: 11,
              cursor: 'pointer',
              letterSpacing: '0.08em',
              transition: 'color 0.2s'
            }}>
            {t(tab.labelKey)}</button>
          )}
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
          {activeTab === 'overview' &&
          <div>
              <div style={{ position: 'relative', height: 200, borderRadius: 8, overflow: 'hidden', marginBottom: 24 }}>
                <AppImage src={project.image} alt={project.imageAlt} fill style={{ objectFit: 'cover' }} />
                <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(to top, #060D1A 0%, transparent 60%)` }} />
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: project.color, boxShadow: `0 0 10px ${project.color}` }} />
              </div>
              <p style={{ fontSize: 14, color: 'rgba(232,244,255,0.7)', lineHeight: 1.8, marginBottom: 20 }}>{project.longDesc}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 24 }}>
                {project.tags.map((tag, i) =>
              <span key={i} style={{
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: 10,
                padding: '4px 10px',
                border: `1px solid ${project.color}33`,
                borderRadius: 4,
                color: project.color,
                background: `${project.color}0a`
              }}>{tag}</span>
              )}
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                {project.github &&
              <a href={project.github} target="_blank" rel="noopener noreferrer" style={{
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: 11,
                color: 'rgba(232,244,255,0.6)',
                textDecoration: 'none',
                padding: '8px 16px',
                border: '1px solid rgba(232,244,255,0.15)',
                borderRadius: 4
              }}>[GitHub →]</a>
              }
                {project.live &&
              <a href={project.live} target="_blank" rel="noopener noreferrer" style={{
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: 11,
                color: project.color,
                textDecoration: 'none',
                padding: '8px 16px',
                border: `1px solid ${project.color}44`,
                borderRadius: 4,
                background: `${project.color}0a`
              }}>[Live Demo →]</a>
              }
              </div>
            </div>
          }

          {activeTab === 'stack' &&
          <div>
              <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 10, color: 'rgba(0,180,255,0.5)', letterSpacing: '0.15em', marginBottom: 20 }}>
                // technology_stack.json
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {project.techStack.map((tech, i) =>
              <div key={i} style={{
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                padding: '14px 16px',
                background: 'rgba(0,180,255,0.03)',
                border: '1px solid rgba(0,180,255,0.1)',
                borderRadius: 6,
                borderLeft: `3px solid ${tech.color}`
              }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 13, fontWeight: 600, color: tech.color }}>{tech.name}</div>
                      <div style={{ fontSize: 12, color: 'rgba(232,244,255,0.45)', marginTop: 2 }}>{tech.role}</div>
                    </div>
                    <div style={{
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: 9,
                  color: 'rgba(0,180,255,0.3)',
                  letterSpacing: '0.1em'
                }}>v{i + 1}.0</div>
                  </div>
              )}
              </div>
            </div>
          }

          {activeTab === 'process' &&
          <div>
              <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 10, color: 'rgba(0,180,255,0.5)', letterSpacing: '0.15em', marginBottom: 20 }}>
                // development_process.log
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                {project.process.map((step, i) =>
              <div key={i} style={{ display: 'flex', gap: 16, paddingBottom: 20, position: 'relative' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                      <div style={{
                    width: 28, height: 28,
                    borderRadius: '50%',
                    background: `${project.color}15`,
                    border: `1px solid ${project.color}44`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: '"JetBrains Mono", monospace',
                    fontSize: 10,
                    color: project.color,
                    flexShrink: 0
                  }}>{String(i + 1).padStart(2, '0')}</div>
                      {i < project.process.length - 1 &&
                  <div style={{ width: 1, flex: 1, background: `${project.color}20`, marginTop: 4 }} />
                  }
                    </div>
                    <div style={{ paddingTop: 4, paddingBottom: 8 }}>
                      <p style={{ fontSize: 13, color: 'rgba(232,244,255,0.65)', lineHeight: 1.7 }}>{step}</p>
                    </div>
                  </div>
              )}
              </div>
            </div>
          }

          {activeTab === 'concepts' &&
          <div>
              <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 10, color: 'rgba(0,180,255,0.5)', letterSpacing: '0.15em', marginBottom: 20 }}>
                // code_concepts_learned.md
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24 }}>
                {project.codeConcepts.map((concept, i) =>
              <div key={i} style={{
                padding: '12px 16px',
                background: 'rgba(0,180,255,0.04)',
                border: '1px solid rgba(0,180,255,0.1)',
                borderRadius: 6,
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: 11,
                color: '#E8F4FF',
                lineHeight: 1.5
              }}>
                    <span style={{ color: '#00B4FF', marginRight: 6 }}>◈</span>
                    {concept}
                  </div>
              )}
              </div>
              <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 10, color: 'rgba(0,180,255,0.5)', letterSpacing: '0.15em', marginBottom: 12 }}>
                // linked_experiments
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {project.experiments.map((exp, i) =>
              <div key={i} style={{
                padding: '10px 14px',
                background: 'rgba(159,122,234,0.05)',
                border: '1px solid rgba(159,122,234,0.15)',
                borderRadius: 4,
                fontSize: 12,
                color: 'rgba(232,244,255,0.6)',
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}>
                    <span style={{ color: '#9F7AEA', fontSize: 10 }}>⬡</span>
                    {exp}
                  </div>
              )}
              </div>
            </div>
          }
        </div>
      </div>
    </div>);

}

function ProjectCard({ project, index, onExpand }: {project: Project;index: number;onExpand: (p: Project) => void;}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const { t } = useLanguage();

  const statusLabels = {
    live: `● ${t('projects.status.live', 'LIVE')}`,
    wip: `◐ ${t('projects.status.wip', 'WIP')}`,
    archived: `○ ${t('projects.status.archived', 'ARCHIVED')}`
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    cardRef.current.style.transform = `perspective(800px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) scale(1.02)`;
  };

  const handleMouseLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.transform = 'perspective(800px) rotateY(0deg) rotateX(0deg) scale(1)';
    setHovered(false);
  };

  const isWide = project.span === 'wide';
  const isTall = project.span === 'tall';

  return (
    <div
      ref={cardRef}
      className="reveal tilt-card"
      style={{
        gridColumn: isWide ? 'span 2' : 'span 1',
        gridRow: isTall ? 'span 2' : 'span 1',
        background: 'var(--bg-card)',
        border: `1px solid ${hovered ? project.color + '33' : 'rgba(0,180,255,0.08)'}`,
        borderRadius: 8,
        overflow: 'hidden',
        cursor: 'pointer',
        transition: 'border-color 0.3s, box-shadow 0.3s, transform 0.15s ease-out',
        boxShadow: hovered ? `0 0 30px ${project.color}22` : 'none',
        transitionDelay: `${index * 0.08}s`
      }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={handleMouseLeave}
      onClick={() => onExpand(project)}>

      {/* Image area */}
      <div style={{ position: 'relative', height: isTall ? 320 : 200, overflow: 'hidden' }}>
        <AppImage
          src={project.image}
          alt={project.imageAlt}
          fill
          style={{
            objectFit: 'cover',
            filter: `grayscale(${hovered ? 0 : 40}%) brightness(${hovered ? 0.9 : 0.7})`,
            transition: 'filter 0.4s',
            transform: hovered ? 'scale(1.05)' : 'scale(1)'
          }} />

        <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(to top, var(--bg-card) 0%, transparent 60%)` }} />
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: project.color, boxShadow: `0 0 10px ${project.color}` }} />
        <div style={{
          position: 'absolute', top: 12, right: 12,
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: 9,
          color: statusColors[project.status],
          background: 'rgba(0,0,0,0.7)',
          padding: '4px 10px',
          borderRadius: 3,
          letterSpacing: '0.1em'
        }}>{statusLabels[project.status]}</div>
        <div style={{
          position: 'absolute', top: 12, left: 12,
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: 9,
          color: 'rgba(232,244,255,0.4)',
          background: 'rgba(0,0,0,0.7)',
          padding: '4px 10px',
          borderRadius: 3,
          letterSpacing: '0.1em'
        }}>{project.year}</div>

        {/* Expand hint on hover */}
        {hovered &&
        <div style={{
          position: 'absolute',
          bottom: 12,
          right: 12,
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: 9,
          color: project.color,
          background: 'rgba(0,0,0,0.8)',
          padding: '4px 10px',
          borderRadius: 3,
          letterSpacing: '0.1em',
          border: `1px solid ${project.color}44`
        }}>click to explore →</div>
        }
      </div>

      {/* Content */}
      <div style={{ padding: '20px 24px 24px' }}>
        <h2 style={{
          fontSize: 18,
          fontWeight: 700,
          letterSpacing: '-0.02em',
          marginBottom: 8,
          color: hovered ? project.color : '#E8F4FF',
          transition: 'color 0.2s'
        }}>{project.title}</h2>
        <p style={{
          fontSize: 13,
          color: 'rgba(232,244,255,0.55)',
          lineHeight: 1.7,
          marginBottom: 16
        }}>{hovered ? project.longDesc : project.description}</p>

        {/* Tags */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
          {project.tags.map((tag, ti) =>
          <span key={ti} style={{
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: 10,
            padding: '3px 8px',
            border: `1px solid ${project.color}22`,
            borderRadius: 3,
            color: 'rgba(232,244,255,0.5)'
          }}>{tag}</span>
          )}
        </div>

        {/* Stack count indicator */}
        <div style={{
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: 9,
          color: 'rgba(0,180,255,0.4)',
          letterSpacing: '0.1em'
        }}>
          {project.techStack.length} technologies · {project.process.length} dev steps
        </div>
      </div>
    </div>);

}

export default function ProjectsClient() {
  const [expandedProject, setExpandedProject] = useState<Project | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) e.target.classList.add('visible');
      }),
      { threshold: 0.05 }
    );
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Prevent body scroll when explorer is open
  useEffect(() => {
    if (expandedProject) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {document.body.style.overflow = '';};
  }, [expandedProject]);

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
      <Sidebar />

      {expandedProject &&
      <ProjectExplorer project={expandedProject} onClose={() => setExpandedProject(null)} />
      }

      <section style={{ paddingTop: 120, paddingBottom: 60, paddingLeft: 32, paddingRight: 32, maxWidth: 1280, margin: '0 auto' }}>
        <div className="section-tag" style={{ marginBottom: 16 }}>projects.directory</div>
        <h1 style={{
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: 'clamp(2.5rem, 6vw, 5rem)',
          fontWeight: 800,
          letterSpacing: '-0.04em',
          lineHeight: 1,
          marginBottom: 16
        }}>
          What I <span className="gradient-text">Built</span>
        </h1>
        <p style={{
          fontSize: 15,
          color: 'rgba(232,244,255,0.55)',
          maxWidth: 520,
          lineHeight: 1.8,
          marginBottom: 8
        }}>
          12+ projects across 2.5 years. From terrible first attempts to polished full-stack apps.
        </p>
        <div style={{
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: 12,
          color: 'rgba(0,180,255,0.5)'
        }}>
          Click any card to explore deep technical details →
        </div>
      </section>

      {/* Bento grid */}
      <section style={{
        maxWidth: 1280, margin: '0 auto',
        padding: '0 32px 100px',
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: 16
      }}>
        {projects.map((project, i) =>
        <ProjectCard key={project.id} project={project} index={i} onExpand={setExpandedProject} />
        )}
      </section>

      {/* Mistakes teaser */}
      <section style={{ maxWidth: 1280, margin: '0 auto', padding: '0 32px 80px' }}>
        <div
          className="reveal"
          style={{
            border: '1px solid rgba(255,59,59,0.2)',
            borderRadius: 8,
            padding: '32px 40px',
            background: 'rgba(255,59,59,0.04)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 20
          }}>
          <div>
            <div style={{
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: 10,
              color: '#FF3B3B',
              letterSpacing: '0.2em',
              marginBottom: 8
            }}>⚠ MISTAKES_MADE.log</div>
            <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>
              I also document what went wrong
            </h3>
            <p style={{ fontSize: 14, color: 'rgba(232,244,255,0.55)' }}>
              Every project taught me something through failure. Those lessons are part of the story.
            </p>
          </div>
          <Link href="/developer-journey">
            <button className="btn-ghost">View Journey →</button>
          </Link>
        </div>
      </section>

      <Footer />
    </div>);

}