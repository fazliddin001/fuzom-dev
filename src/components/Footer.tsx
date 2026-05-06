'use client';
import React from 'react';
import Link from 'next/link';
import { useLanguage } from '@/contexts/LanguageContext';

const footerSections = [
  {
    titleKey: 'footer.explore',
    links: [
      { labelKey: 'nav.about', href: '/about' },
      { labelKey: 'nav.journey', href: '/developer-journey' },
      { labelKey: 'nav.projects', href: '/projects' },
      { labelKey: 'nav.experiments', href: '/experiments' },
    ],
  },
  {
    titleKey: 'footer.more',
    links: [
      { labelKey: 'nav.mistakes', href: '/mistakes-lessons' },
      { labelKey: 'nav.future', href: '/future-vision' },
      { labelKey: 'nav.contact', href: '/contact' },
    ],
  },
];

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer style={{
      borderTop: '1px solid rgba(0,180,255,0.08)',
      background: 'var(--bg)',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Subtle gradient top */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 1,
        background: 'linear-gradient(90deg, transparent, rgba(0,180,255,0.2), transparent)',
        pointerEvents: 'none',
      }} />

      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '48px 32px 32px' }}>
        {/* Top row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto auto', gap: 48, marginBottom: 40, alignItems: 'start' }}>
          {/* Brand */}
          <div>
            <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 16, fontWeight: 700, color: '#00B4FF', letterSpacing: '0.04em', marginBottom: 8 }}>
              fazliddin<span style={{ color: 'rgba(0,180,255,0.3)' }}>.dev</span>
            </div>
            <p style={{ fontSize: 13, color: 'rgba(240,246,255,0.35)', lineHeight: 1.7, maxWidth: 280 }}>
              {t('footer.tagline', 'A multilingual, AI-powered developer platform. Built with passion and curiosity.')}
            </p>
            <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
              {[
                { label: 'GitHub', href: 'https://github.com', icon: '⬡' },
                { label: 'LinkedIn', href: 'https://linkedin.com', icon: '◉' },
              ].map(social => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    fontFamily: '"JetBrains Mono", monospace',
                    fontSize: 10, letterSpacing: '0.1em',
                    color: 'rgba(0,180,255,0.5)',
                    textDecoration: 'none',
                    padding: '5px 12px',
                    border: '1px solid rgba(0,180,255,0.12)',
                    borderRadius: 6,
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLElement).style.color = '#00B4FF';
                    (e.currentTarget as HTMLElement).style.borderColor = 'rgba(0,180,255,0.3)';
                    (e.currentTarget as HTMLElement).style.background = 'rgba(0,180,255,0.06)';
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLElement).style.color = 'rgba(0,180,255,0.5)';
                    (e.currentTarget as HTMLElement).style.borderColor = 'rgba(0,180,255,0.12)';
                    (e.currentTarget as HTMLElement).style.background = 'transparent';
                  }}
                >
                  <span>{social.icon}</span>
                  {social.label}
                </a>
              ))}
            </div>
          </div>

          {/* Nav sections */}
          {footerSections.map(section => (
            <div key={section.titleKey}>
              <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, letterSpacing: '0.2em', color: 'rgba(0,180,255,0.4)', marginBottom: 14, textTransform: 'uppercase' }}>
                {t(section.titleKey, section.titleKey)}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {section.links.map(link => (
                  <Link
                    key={link.href}
                    href={link.href}
                    style={{
                      fontFamily: '"JetBrains Mono", monospace',
                      fontSize: 11, color: 'rgba(240,246,255,0.4)',
                      textDecoration: 'none', letterSpacing: '0.04em',
                      transition: 'color 0.2s',
                    }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = '#00B4FF'; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = 'rgba(240,246,255,0.4)'; }}
                  >
                    {t(link.labelKey)}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Divider */}
        <div style={{ height: 1, background: 'linear-gradient(90deg, transparent, rgba(0,180,255,0.1), transparent)', marginBottom: 24 }} />

        {/* Bottom row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 11, color: 'rgba(240,246,255,0.25)', letterSpacing: '0.05em' }}>
            © 2026 <span style={{ color: 'rgba(0,180,255,0.5)' }}>Fuzom</span> — {t('footer.built', 'Built with passion')}
          </span>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#68D391', boxShadow: '0 0 6px rgba(104,211,145,0.6)' }} />
            <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 10, color: 'rgba(104,211,145,0.6)', letterSpacing: '0.1em' }}>
              {t('footer.status', 'SYSTEM ONLINE')}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}