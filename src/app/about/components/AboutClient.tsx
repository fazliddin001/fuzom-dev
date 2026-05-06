'use client';
import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import Sidebar from '@/components/Sidebar';
import Footer from '@/components/Footer';
import AppImage from '@/components/ui/AppImage';
import { useLanguage } from '@/contexts/LanguageContext';

export default function AboutClient() {
  const { t } = useLanguage();
  const skillBarsRef = useRef<HTMLDivElement>(null);
  const filledRef = useRef(false);

  const skills = [
  { name: 'HTML & CSS', level: 90, color: '#00B4FF' },
  { name: 'JavaScript', level: 82, color: '#60CFFF' },
  { name: 'TypeScript', level: 75, color: '#0EA5E9' },
  { name: 'React / Next.js', level: 80, color: '#00B4FF' },
  { name: 'Node.js', level: 65, color: '#60CFFF' },
  { name: 'Git & DevOps', level: 70, color: '#0EA5E9' }];


  const techStack = [
  'React', 'Next.js', 'TypeScript', 'JavaScript',
  'Tailwind CSS', 'Node.js', 'Git', 'Figma',
  'PostgreSQL', 'REST APIs', 'GSAP', 'Three.js'];


  const facts = [
  { icon: '📍', labelKey: 'about.fact.location', valueKey: 'about.fact.location.val' },
  { icon: '🎓', labelKey: 'about.fact.education', valueKey: 'about.fact.education.val' },
  { icon: '⏱', labelKey: 'about.fact.since', valueKey: 'about.fact.since.val' },
  { icon: '💼', labelKey: 'about.fact.status', valueKey: 'about.fact.status.val' },
  { icon: '🌐', labelKey: 'about.fact.languages', valueKey: 'about.fact.languages.val' },
  { icon: '☕', labelKey: 'about.fact.fuel', valueKey: 'about.fact.fuel.val' }];


  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) e.target.classList.add('visible');
      }),
      { threshold: 0.1 }
    );
    document.querySelectorAll('.reveal, .reveal-left, .reveal-right')?.forEach((el) => observer?.observe(el));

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
    if (skillBarsRef?.current) barObserver?.observe(skillBarsRef?.current);

    return () => {
      observer?.disconnect();
      barObserver?.disconnect();
    };
  }, []);

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
      <Sidebar />
      {/* ── PAGE HEADER ── */}
      <section style={{
        paddingTop: 120,
        paddingBottom: 60,
        paddingLeft: 32,
        paddingRight: 32,
        maxWidth: 1280,
        margin: '0 auto'
      }}>
        <div className="section-tag" style={{ marginBottom: 16 }}>{t('about.tag', 'system_user.info')}</div>
        <h1 style={{
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: 'clamp(2.5rem, 6vw, 5rem)',
          fontWeight: 800,
          letterSpacing: '-0.04em',
          lineHeight: 1,
          marginBottom: 16
        }}>
          {t('about.title', 'About')} <span className="gradient-text">{t('about.title', 'Me')?.split(' ')?.pop()}</span>
        </h1>
        <p style={{
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: 13,
          color: 'rgba(232,244,255,0.4)',
          letterSpacing: '0.1em'
        }}>
          &gt; whoami — full_stack_developer.exe
        </p>
      </section>
      {/* ── MAIN SPLIT ── */}
      <section style={{
        maxWidth: 1280,
        margin: '0 auto',
        padding: '40px 32px 80px',
        display: 'grid',
        gridTemplateColumns: '1fr 1.5fr',
        gap: 60,
        alignItems: 'start'
      }}>
        {/* Left — portrait */}
        <div className="reveal-left">
          <div style={{
            position: 'relative',
            borderRadius: 8,
            overflow: 'hidden',
            border: '1px solid rgba(0,180,255,0.15)',
            aspectRatio: '3/4'
          }}>
            <AppImage
              src="https://img.rocket.new/generatedImages/rocket_gen_img_1b525bce2-1773097091615.png"
              alt="Fazliddin — developer working at a glowing screen setup in dark environment"
              fill
              style={{ objectFit: 'cover', filter: 'grayscale(30%) brightness(0.85)' }} />
            {/* Scanline overlay */}
            <div style={{
              position: 'absolute', inset: 0,
              backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,180,255,0.02) 2px, rgba(0,180,255,0.02) 4px)',
              pointerEvents: 'none'
            }} />
            {/* Blue tint */}
            <div style={{
              position: 'absolute', inset: 0,
              background: 'linear-gradient(to top, rgba(0,180,255,0.12) 0%, transparent 60%)',
              pointerEvents: 'none'
            }} />
            <div style={{
              position: 'absolute', top: 12, left: 12,
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: 9, color: '#00B4FF',
              letterSpacing: '0.2em', opacity: 0.7
            }}>REC ●</div>
            <div style={{
              position: 'absolute', bottom: 12, right: 12,
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: 9, color: '#00B4FF',
              letterSpacing: '0.1em', opacity: 0.7
            }}>FAZLIDDIN.DEV</div>
          </div>

          {/* Facts grid */}
          <div style={{
            marginTop: 24,
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 1,
            border: '1px solid rgba(0,180,255,0.1)',
            borderRadius: 8,
            overflow: 'hidden'
          }}>
            {facts?.map((f, i) =>
            <div key={i} style={{
              padding: '14px 16px',
              background: 'rgba(0,180,255,0.02)',
              borderRight: i % 2 === 0 ? '1px solid rgba(0,180,255,0.08)' : 'none',
              borderBottom: i < facts?.length - 2 ? '1px solid rgba(0,180,255,0.08)' : 'none'
            }}>
                <div style={{ fontSize: 16, marginBottom: 4 }}>{f?.icon}</div>
                <div style={{
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: 9, color: 'rgba(0,180,255,0.5)',
                letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 2
              }}>{t(f?.labelKey)}</div>
                <div style={{ fontSize: 12, color: 'rgba(232,244,255,0.8)' }}>{t(f?.valueKey)}</div>
              </div>
            )}
          </div>
        </div>

        {/* Right — bio + skills */}
        <div className="reveal-right">
          <div className="terminal-window" style={{ marginBottom: 32 }}>
            <div className="terminal-titlebar">
              <div className="terminal-dot" style={{ background: '#FF5F57' }} />
              <div className="terminal-dot" style={{ background: '#FEBC2E' }} />
              <div className="terminal-dot" style={{ background: '#28C840' }} />
              <span style={{
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: 11, color: 'rgba(232,244,255,0.4)', marginLeft: 8
              }}>{t('about.terminal.title', 'bio.md')}</span>
            </div>
            <div style={{ padding: '24px 28px' }}>
              <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 16, color: '#00B4FF' }}>
                {t('about.greeting', "Hi, I'm Fazliddin 👋")}
              </h2>
              <p style={{ fontSize: 15, lineHeight: 1.9, color: 'rgba(232,244,255,0.75)', marginBottom: 16 }}>
                {t('about.bio1')}
              </p>
              <p style={{ fontSize: 15, lineHeight: 1.9, color: 'rgba(232,244,255,0.75)', marginBottom: 16 }}>
                {t('about.bio2')}
              </p>
              <p style={{ fontSize: 15, lineHeight: 1.9, color: 'rgba(232,244,255,0.75)' }}>
                {t('about.bio3')}
              </p>
            </div>
          </div>

          {/* Skills */}
          <div ref={skillBarsRef}>
            <div className="section-tag" style={{ marginBottom: 24 }}>{t('about.skills.tag', 'skill_matrix.json')}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {skills?.map((skill, i) =>
              <div key={i}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 12, color: 'rgba(232,244,255,0.8)' }}>{skill?.name}</span>
                    <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 11, color: skill?.color }}>{skill?.level}%</span>
                  </div>
                  <div style={{ height: 4, background: 'rgba(255,255,255,0.05)', borderRadius: 2, overflow: 'hidden' }}>
                    <div
                    className="skill-bar-fill"
                    data-width={skill?.level}
                    style={{
                      height: '100%', width: 0,
                      background: `linear-gradient(90deg, ${skill?.color}, ${skill?.color}99)`,
                      borderRadius: 2,
                      boxShadow: `0 0 8px ${skill?.color}66`,
                      transition: `width 1.2s cubic-bezier(0.22,1,0.36,1) ${i * 0.1}s`
                    }} />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Tech stack */}
          <div style={{ marginTop: 40 }}>
            <div className="section-tag" style={{ marginBottom: 20 }}>{t('about.stack.tag', 'tech_stack[]')}</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {techStack?.map((tech, i) =>
              <span key={i} style={{
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: 11, padding: '6px 14px',
                border: '1px solid rgba(0,180,255,0.2)',
                borderRadius: 4, color: 'rgba(0,180,255,0.8)',
                background: 'rgba(0,180,255,0.04)',
                letterSpacing: '0.05em',
                transition: 'border-color 0.2s, background 0.2s', cursor: 'default'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'rgba(0,180,255,0.5)';
                e.currentTarget.style.background = 'rgba(0,180,255,0.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'rgba(0,180,255,0.2)';
                e.currentTarget.style.background = 'rgba(0,180,255,0.04)';
              }}>

                  {tech}
                </span>
              )}
            </div>
          </div>

          {/* CTA */}
          <div style={{ marginTop: 40, display: 'flex', gap: 16 }}>
            <Link href="/developer-journey" style={{ textDecoration: 'none' }}>
              <button style={{
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: 11, fontWeight: 600,
                letterSpacing: '0.1em', textTransform: 'uppercase',
                padding: '12px 24px',
                background: '#00B4FF',
                color: '#030610',
                border: 'none',
                borderRadius: 4,
                cursor: 'pointer',
                transition: 'box-shadow 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.boxShadow = '0 0 20px rgba(0,180,255,0.4)'}
              onMouseLeave={(e) => e.currentTarget.style.boxShadow = 'none'}>

                {t('nav.journey', 'Developer Journey')} →
              </button>
            </Link>
            <Link href="/contact" style={{ textDecoration: 'none' }}>
              <button style={{
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: 11, fontWeight: 600,
                letterSpacing: '0.1em', textTransform: 'uppercase',
                padding: '12px 24px',
                background: 'transparent',
                color: '#00B4FF',
                border: '1px solid rgba(0,180,255,0.3)',
                borderRadius: 4,
                cursor: 'pointer',
                transition: 'background 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(0,180,255,0.08)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>

                {t('nav.hire', 'Hire Me')}
              </button>
            </Link>
          </div>
        </div>
      </section>
      <Footer />
    </div>);

}