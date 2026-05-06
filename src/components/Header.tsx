'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import AppLogo from '@/components/ui/AppLogo';

const navItems = [
  { label: 'Home', href: '/homepage' },
  { label: 'About', href: '/about' },
  { label: 'Journey', href: '/developer-journey' },
  { label: 'Mistakes', href: '/mistakes-lessons' },
  { label: 'Projects', href: '/projects' },
  { label: 'Experiments', href: '/experiments' },
  { label: 'Future', href: '/future-vision' },
  { label: 'Contact', href: '/contact' },
];

export default function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
      const el = document.documentElement;
      const pct = (window.scrollY / (el?.scrollHeight - el?.clientHeight)) * 100;
      setProgress(pct);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      {/* Progress bar */}
      <div
        className="progress-bar"
        style={{ width: `${progress}%` }}
      />
      <header
        style={{
          position: 'fixed',
          top: 0, left: 0, right: 0,
          zIndex: 500,
          transition: 'background 0.3s, border-color 0.3s, backdrop-filter 0.3s',
          background: scrolled ? 'rgba(3,3,3,0.92)' : 'transparent',
          borderBottom: scrolled ? '1px solid rgba(0,180,255,0.08)' : '1px solid transparent',
          backdropFilter: scrolled ? 'blur(20px)' : 'none',
        }}
      >
        <nav
          style={{
            maxWidth: 1280,
            margin: '0 auto',
            padding: '0 32px',
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          {/* Logo */}
          <Link href="/homepage" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
            <AppLogo size={28} />
            <span
              style={{
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: 14,
                fontWeight: 700,
                color: '#00B4FF',
                letterSpacing: '0.05em',
              }}
            >
              fazliddin<span style={{ color: 'rgba(0,180,255,0.5)' }}>.dev</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 24 }} className="hidden md:flex">
            {navItems?.map((item) => (
              <Link
                key={item?.href}
                href={item?.href}
                style={{
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: 10,
                  fontWeight: 500,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase' as const,
                  color: pathname === item?.href ? '#00B4FF' : 'rgba(232,244,255,0.45)',
                  textDecoration: 'none',
                  transition: 'color 0.2s',
                  borderBottom: pathname === item?.href ? '1px solid #00B4FF' : '1px solid transparent',
                  paddingBottom: 2,
                }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = '#00B4FF'}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = pathname === item?.href ? '#00B4FF' : 'rgba(232,244,255,0.45)'}
              >
                {item?.label}
              </Link>
            ))}
            <Link href="/contact">
              <button style={{
                background: 'transparent',
                border: '1px solid rgba(0,180,255,0.4)',
                color: '#00B4FF',
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: 10,
                fontWeight: 600,
                letterSpacing: '0.15em',
                textTransform: 'uppercase' as const,
                padding: '8px 18px',
                borderRadius: 3,
                cursor: 'pointer',
                transition: 'background 0.2s, box-shadow 0.2s',
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.background = 'rgba(0,180,255,0.1)';
                (e.currentTarget as HTMLElement).style.boxShadow = '0 0 16px rgba(0,180,255,0.2)';
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.background = 'transparent';
                (e.currentTarget as HTMLElement).style.boxShadow = 'none';
              }}
              >
                Hire Me
              </button>
            </Link>
          </div>

          {/* Mobile toggle */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden"
            style={{
              background: 'transparent',
              border: '1px solid rgba(0,180,255,0.2)',
              borderRadius: 4,
              padding: '6px 10px',
              cursor: 'pointer',
              color: '#00B4FF',
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: 12,
            }}
          >
            {mobileOpen ? '[×]' : '[≡]'}
          </button>
        </nav>

        {/* Mobile menu */}
        {mobileOpen && (
          <div
            style={{
              background: 'rgba(3,3,3,0.98)',
              borderBottom: '1px solid rgba(0,180,255,0.1)',
              padding: '20px 32px',
            }}
          >
            {navItems?.map((item) => (
              <Link
                key={item?.href}
                href={item?.href}
                onClick={() => setMobileOpen(false)}
                style={{
                  display: 'block',
                  padding: '12px 0',
                  borderBottom: '1px solid rgba(0,180,255,0.06)',
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: 12,
                  color: pathname === item?.href ? '#00B4FF' : 'rgba(232,244,255,0.5)',
                  textDecoration: 'none',
                  letterSpacing: '0.1em',
                }}
              >
                {pathname === item?.href ? '▶ ' : '  '}{item?.label}
              </Link>
            ))}
          </div>
        )}
      </header>
    </>
  );
}