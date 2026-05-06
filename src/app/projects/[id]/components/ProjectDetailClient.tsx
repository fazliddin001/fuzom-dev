'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import Sidebar from '@/components/Sidebar';
import Footer from '@/components/Footer';
import AppImage from '@/components/ui/AppImage';

interface ProjectDetail {
  id: string;
  title: string;
  description: string;
  longDesc: string;
  challenge: string;
  solution: string;
  tags: string[];
  image: string;
  imageAlt: string;
  color: string;
  status: 'live' | 'wip' | 'archived';
  year: string;
  github?: string;
  live?: string;
  techStack: {name: string;purpose: string;}[];
  experiments: {title: string;desc: string;href: string;}[];
  notes: string[];
}

const projectDetails: Record<string, ProjectDetail> = {
  p1: {
    id: 'p1',
    title: 'DevTrack',
    description: 'Personal project management for developers',
    longDesc: 'A Kanban-style task manager built with Next.js and TypeScript. Features drag-and-drop, dark mode, and local storage persistence.',
    challenge: 'Building a smooth drag-and-drop experience without external DnD libraries proved harder than expected. The state management for nested columns and cards required careful design.',
    solution: 'Used native HTML5 drag events with custom state management. Implemented optimistic updates for instant UI feedback while persisting to localStorage asynchronously.',
    tags: ['Next.js', 'TypeScript', 'Tailwind', 'DnD'],
    image: "https://img.rocket.new/generatedImages/rocket_gen_img_1193fa7c5-1772950527145.png",
    imageAlt: 'Dark kanban board interface with task cards and columns on computer screen',
    color: '#00B4FF',
    status: 'live',
    year: '2025',
    github: 'https://github.com',
    live: 'https://example.com',
    techStack: [
    { name: 'Next.js 15', purpose: 'App Router, Server Components, file-based routing' },
    { name: 'TypeScript', purpose: 'Type safety for complex state shapes' },
    { name: 'Tailwind CSS', purpose: 'Utility-first styling with dark mode' },
    { name: 'localStorage', purpose: 'Client-side persistence without a backend' }],

    experiments: [
    { title: 'Drag & Drop Experiment', desc: 'Testing native HTML5 drag events', href: '/experiments' },
    { title: 'State Machine Pattern', desc: 'XState-inspired state management', href: '/experiments' }],

    notes: [
    'Native DnD API has quirks on mobile — consider touch events separately',
    'Optimistic updates make the UI feel 10x faster',
    'TypeScript generics are perfect for reusable column/card types']

  },
  p2: {
    id: 'p2',
    title: 'WeatherNow',
    description: 'Real-time weather with clean UI',
    longDesc: 'My first API integration project. Fetches live weather data and renders animated weather icons based on conditions.',
    challenge: 'Understanding async/await and handling API errors gracefully was the main challenge. Also had to learn about CORS and API keys.',
    solution: 'Built a simple proxy layer to hide the API key. Used conditional rendering for different weather states with CSS animations for each condition.',
    tags: ['JavaScript', 'OpenWeather API', 'CSS'],
    image: "https://img.rocket.new/generatedImages/rocket_gen_img_1c65d3bfd-1772098301932.png",
    imageAlt: 'Weather app interface showing sunny forecast with temperature and humidity data',
    color: '#60CFFF',
    status: 'live',
    year: '2024',
    github: 'https://github.com',
    techStack: [
    { name: 'Vanilla JavaScript', purpose: 'DOM manipulation and fetch API' },
    { name: 'OpenWeather API', purpose: 'Real-time weather data' },
    { name: 'CSS Animations', purpose: 'Weather condition visualizations' }],

    experiments: [
    { title: 'Fetch API Patterns', desc: 'Error handling and loading states', href: '/experiments' }],

    notes: [
    'Always handle API errors — networks are unreliable',
    'Cache API responses to avoid rate limits',
    'CSS animations can replace heavy icon libraries']

  }
};

interface ProjectDetailClientProps {
  projectId: string;
}

export default function ProjectDetailClient({ projectId }: ProjectDetailClientProps) {
  const project = projectDetails[projectId];
  const [activeTab, setActiveTab] = useState<'overview' | 'technical' | 'experiments' | 'notes'>('overview');

  if (!project) {
    return (
      <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
        <Sidebar />
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          minHeight: '100vh', flexDirection: 'column', gap: 16
        }}>
          <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 14, color: '#FF3B3B' }}>
            ERROR: Project not found
          </div>
          <Link href="/projects">
            <button className="btn-ghost">← Back to Projects</button>
          </Link>
        </div>
      </div>);

  }

  const tabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'technical', label: 'Technical Deep Dive' },
  { id: 'experiments', label: 'Linked Experiments' },
  { id: 'notes', label: 'Dev Notes' }] as
  const;

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
      <Sidebar />

      {/* Hero */}
      <section style={{
        paddingTop: 100,
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute', inset: 0,
          background: `radial-gradient(ellipse at 50% 0%, ${project.color}10 0%, transparent 60%)`,
          pointerEvents: 'none'
        }} />

        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '40px 32px' }}>
          {/* Breadcrumb */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: 11, color: 'rgba(0,180,255,0.5)',
            marginBottom: 32
          }}>
            <Link href="/projects" style={{ color: 'rgba(0,180,255,0.5)', textDecoration: 'none' }}>
              projects
            </Link>
            <span>/</span>
            <span style={{ color: project.color }}>{project.id}</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60, alignItems: 'start' }}>
            <div>
              {/* Status + year */}
              <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
                <span style={{
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: 10, padding: '4px 12px',
                  border: `1px solid ${project.color}44`,
                  borderRadius: 3, color: project.color,
                  background: `${project.color}10`
                }}>
                  {project.status.toUpperCase()}
                </span>
                <span style={{
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: 10, padding: '4px 12px',
                  border: '1px solid rgba(0,180,255,0.15)',
                  borderRadius: 3, color: 'rgba(232,244,255,0.5)'
                }}>
                  {project.year}
                </span>
              </div>

              <h1 style={{
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: 'clamp(2rem, 5vw, 4rem)',
                fontWeight: 800,
                letterSpacing: '-0.04em',
                lineHeight: 1,
                marginBottom: 16,
                color: '#E8F4FF'
              }}>
                {project.title}
              </h1>

              <p style={{
                fontSize: 16, lineHeight: 1.8,
                color: 'rgba(232,244,255,0.65)',
                marginBottom: 32
              }}>
                {project.longDesc}
              </p>

              {/* Tags */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 32 }}>
                {project.tags.map((tag, i) =>
                <span key={i} style={{
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: 11, padding: '5px 12px',
                  border: `1px solid ${project.color}33`,
                  borderRadius: 4, color: project.color,
                  background: `${project.color}08`
                }}>{tag}</span>
                )}
              </div>

              {/* Links */}
              <div style={{ display: 'flex', gap: 12 }}>
                {project.github &&
                <a href={project.github} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                    <button className="btn-ghost">[GitHub]</button>
                  </a>
                }
                {project.live &&
                <a href={project.live} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                    <button className="btn-primary"><span>[Live Demo →]</span></button>
                  </a>
                }
              </div>
            </div>

            {/* Image */}
            <div style={{
              position: 'relative', borderRadius: 8, overflow: 'hidden',
              border: `1px solid ${project.color}22`,
              aspectRatio: '16/9',
              boxShadow: `0 0 40px ${project.color}15`
            }}>
              <AppImage
                src={project.image}
                alt={project.imageAlt}
                fill
                style={{ objectFit: 'cover' }} />

              <div style={{
                position: 'absolute', top: 0, left: 0, right: 0,
                height: 2, background: project.color,
                boxShadow: `0 0 10px ${project.color}`
              }} />
            </div>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <section style={{ maxWidth: 1280, margin: '0 auto', padding: '0 32px' }}>
        <div style={{
          display: 'flex', gap: 0,
          borderBottom: '1px solid rgba(0,180,255,0.1)',
          marginBottom: 40
        }}>
          {tabs.map((tab) =>
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: 11, fontWeight: 500,
              letterSpacing: '0.1em',
              padding: '14px 20px',
              background: 'transparent',
              border: 'none',
              borderBottom: activeTab === tab.id ? `2px solid ${project.color}` : '2px solid transparent',
              color: activeTab === tab.id ? project.color : 'rgba(232,244,255,0.4)',
              cursor: 'pointer',
              transition: 'color 0.2s',
              marginBottom: -1
            }}>

              {tab.label}
            </button>
          )}
        </div>

        {/* Tab content */}
        <div style={{ paddingBottom: 80 }}>
          {activeTab === 'overview' &&
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32 }}>
              <div style={{
              background: 'var(--bg-card)',
              border: '1px solid rgba(0,180,255,0.1)',
              borderRadius: 8, padding: '28px'
            }}>
                <div className="section-tag" style={{ marginBottom: 16 }}>The Challenge</div>
                <p style={{ fontSize: 14, lineHeight: 1.9, color: 'rgba(232,244,255,0.7)' }}>
                  {project.challenge}
                </p>
              </div>
              <div style={{
              background: 'var(--bg-card)',
              border: '1px solid rgba(0,180,255,0.1)',
              borderRadius: 8, padding: '28px'
            }}>
                <div className="section-tag" style={{ marginBottom: 16 }}>The Solution</div>
                <p style={{ fontSize: 14, lineHeight: 1.9, color: 'rgba(232,244,255,0.7)' }}>
                  {project.solution}
                </p>
              </div>
            </div>
          }

          {activeTab === 'technical' &&
          <div>
              <div className="section-tag" style={{ marginBottom: 24 }}>Tech Stack Breakdown</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {project.techStack.map((tech, i) =>
              <div key={i} style={{
                display: 'flex', alignItems: 'flex-start', gap: 20,
                padding: '20px 24px',
                background: 'var(--bg-card)',
                border: '1px solid rgba(0,180,255,0.08)',
                borderRadius: 8
              }}>
                    <div style={{
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: 12, fontWeight: 600,
                  color: project.color,
                  minWidth: 160
                }}>{tech.name}</div>
                    <div style={{ fontSize: 14, color: 'rgba(232,244,255,0.6)', lineHeight: 1.7 }}>
                      {tech.purpose}
                    </div>
                  </div>
              )}
              </div>
            </div>
          }

          {activeTab === 'experiments' &&
          <div>
              <div className="section-tag" style={{ marginBottom: 24 }}>Linked Experiments</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
                {project.experiments.map((exp, i) =>
              <Link key={i} href={exp.href} style={{ textDecoration: 'none' }}>
                    <div style={{
                  padding: '24px',
                  background: 'var(--bg-card)',
                  border: '1px solid rgba(0,180,255,0.1)',
                  borderRadius: 8,
                  cursor: 'pointer',
                  transition: 'border-color 0.2s, background 0.2s'
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.borderColor = 'rgba(0,180,255,0.3)';
                  (e.currentTarget as HTMLElement).style.background = 'rgba(0,180,255,0.04)';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.borderColor = 'rgba(0,180,255,0.1)';
                  (e.currentTarget as HTMLElement).style.background = 'var(--bg-card)';
                }}>
                      <div style={{
                    fontFamily: '"JetBrains Mono", monospace',
                    fontSize: 13, fontWeight: 600,
                    color: '#00B4FF', marginBottom: 8
                  }}>{exp.title}</div>
                      <div style={{ fontSize: 13, color: 'rgba(232,244,255,0.55)' }}>{exp.desc}</div>
                      <div style={{
                    marginTop: 16, fontFamily: '"JetBrains Mono", monospace',
                    fontSize: 11, color: 'rgba(0,180,255,0.4)'
                  }}>View experiment →</div>
                    </div>
                  </Link>
              )}
              </div>
            </div>
          }

          {activeTab === 'notes' &&
          <div>
              <div className="section-tag" style={{ marginBottom: 24 }}>Developer Notes</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {project.notes.map((note, i) =>
              <div key={i} style={{
                display: 'flex', gap: 16,
                padding: '16px 20px',
                background: 'var(--bg-card)',
                border: '1px solid rgba(0,180,255,0.08)',
                borderRadius: 6
              }}>
                    <span style={{
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: 12, color: project.color, flexShrink: 0
                }}>#{String(i + 1).padStart(2, '0')}</span>
                    <p style={{ fontSize: 14, color: 'rgba(232,244,255,0.7)', lineHeight: 1.7 }}>{note}</p>
                  </div>
              )}
              </div>
            </div>
          }
        </div>
      </section>

      {/* Back navigation */}
      <section style={{ maxWidth: 1280, margin: '0 auto', padding: '0 32px 60px' }}>
        <Link href="/projects" style={{ textDecoration: 'none' }}>
          <button className="btn-ghost">← Back to All Projects</button>
        </Link>
      </section>

      <Footer />
    </div>);

}