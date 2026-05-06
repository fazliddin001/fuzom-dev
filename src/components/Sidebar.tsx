'use client';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import AppLogo from '@/components/ui/AppLogo';
import { useLanguage, LANGUAGES, type Language } from '@/contexts/LanguageContext';

const navItems = [
  { labelKey: 'nav.home', href: '/homepage', icon: '⌂', num: '01', descKey: 'nav.desc.home' },
  { labelKey: 'nav.about', href: '/about', icon: '◉', num: '02', descKey: 'nav.desc.about' },
  { labelKey: 'nav.journey', href: '/developer-journey', icon: '◈', num: '03', descKey: 'nav.desc.journey' },
  { labelKey: 'nav.mistakes', href: '/mistakes-lessons', icon: '⚡', num: '04', descKey: 'nav.desc.mistakes' },
  { labelKey: 'nav.projects', href: '/projects', icon: '◻', num: '05', descKey: 'nav.desc.projects' },
  { labelKey: 'nav.experiments', href: '/experiments', icon: '⬡', num: '06', descKey: 'nav.desc.experiments' },
  { labelKey: 'nav.skillmap', href: '/skill-map', icon: '◎', num: '07', descKey: 'nav.desc.skillmap' },
  { labelKey: 'nav.future', href: '/future-vision', icon: '◆', num: '08', descKey: 'nav.desc.future' },
  { labelKey: 'nav.thinking', href: '/thinking-room', icon: '◐', num: '09', descKey: 'nav.desc.thinking' },
  { labelKey: 'nav.contact', href: '/contact', icon: '✉', num: '10', descKey: 'nav.desc.contact' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { t, language, setLanguage, languageInfo, isRTL } = useLanguage();
  const [open, setOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setMounted(true);
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const el = document.documentElement;
      const pct = (window.scrollY / (el.scrollHeight - el.clientHeight)) * 100;
      setProgress(isNaN(pct) ? 0 : Math.min(100, pct));
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setOpen(false);
  }, [pathname]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.body.style.overflow = mobileOpen ? 'hidden' : '';
    }
    return () => { if (typeof document !== 'undefined') document.body.style.overflow = ''; };
  }, [mobileOpen]);

  const handleMouseEnterTrigger = useCallback(() => {
    if (isMobile) return;
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    setOpen(true);
  }, [isMobile]);

  const handleMouseLeaveSidebar = useCallback(() => {
    if (isMobile) return;
    closeTimerRef.current = setTimeout(() => {
      setOpen(false);
      setLangOpen(false);
    }, 280);
  }, [isMobile]);

  const handleMouseEnterSidebar = useCallback(() => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
  }, []);

  if (pathname?.startsWith('/admin')) return null;

  const sidebarEdge = isRTL ? 'right' : 'left';
  const triggerEdge = isRTL ? { right: 0 } : { left: 0 };
  const isVisible = isMobile ? mobileOpen : open;

  return (
    <>
      <style>{`
        @keyframes nav-item-in {
          from { opacity: 0; transform: translateX(-12px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes lang-dropdown-in {
          from { opacity: 0; transform: translateY(-8px) scale(0.96); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes sidebar-glow-pulse {
          0%, 100% { box-shadow: 12px 0 80px rgba(0,0,0,0.6), 4px 0 30px rgba(0,180,255,0.04); }
          50% { box-shadow: 12px 0 80px rgba(0,0,0,0.6), 4px 0 40px rgba(0,180,255,0.08); }
        }
        .nav-item-stagger { animation: nav-item-in 0.42s cubic-bezier(0.16,1,0.3,1) both; }
        .lang-dropdown-anim { animation: lang-dropdown-in 0.22s cubic-bezier(0.16,1,0.3,1) both; }
        .sidebar-backdrop { backdrop-filter: blur(28px); -webkit-backdrop-filter: blur(28px); }
        .nav-item-link { text-decoration: none; display: block; }
        .nav-item-link:focus-visible { outline: 1px solid rgba(0,180,255,0.4); outline-offset: -2px; border-radius: 4px; }
        .sidebar-lang-item:hover { background: rgba(0,180,255,0.07) !important; color: rgba(240,246,255,0.9) !important; }
        .nav-item-desc {
          font-family: 'JetBrains Mono', monospace;
          font-size: 9px;
          color: rgba(0,180,255,0.35);
          letter-spacing: 0.08em;
          margin-top: 1px;
          transition: color 0.2s;
        }
        .nav-item-wrap:hover .nav-item-desc { color: rgba(0,180,255,0.55); }
        .sidebar-open-glow { animation: sidebar-glow-pulse 3s ease-in-out infinite; }
      `}</style>

      {/* Scroll progress bar */}
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0,
        height: 2,
        background: `linear-gradient(90deg, #0066FF 0%, #00B4FF ${progress}%, transparent ${progress}%)`,
        zIndex: 1001,
        boxShadow: progress > 2 ? '0 0 10px rgba(0,180,255,0.5)' : 'none',
        transition: 'background 0.06s linear',
        pointerEvents: 'none',
      }} />

      {/* Mobile hamburger */}
      {isMobile && (
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          style={{
            position: 'fixed', top: 16, left: 16, zIndex: 900,
            width: 44, height: 44, borderRadius: 10,
            background: 'rgba(5,7,15,0.97)',
            border: `1px solid ${mobileOpen ? 'rgba(0,180,255,0.35)' : 'rgba(0,180,255,0.18)'}`,
            cursor: 'pointer', display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', gap: 5,
            boxShadow: mobileOpen ? '0 0 20px rgba(0,180,255,0.15), 0 4px 20px rgba(0,0,0,0.5)' : '0 4px 20px rgba(0,0,0,0.5)',
            transition: 'all 0.3s cubic-bezier(0.16,1,0.3,1)',
          }}
        >
          {[0, 1, 2].map(i => (
            <div key={i} style={{
              width: 18, height: 1.5, background: mobileOpen ? '#00B4FF' : 'rgba(0,180,255,0.7)', borderRadius: 1,
              transition: 'all 0.32s cubic-bezier(0.16,1,0.3,1)',
              transform: mobileOpen
                ? i === 0 ? 'rotate(45deg) translateY(6.5px)'
                  : i === 2 ? 'rotate(-45deg) translateY(-6.5px)' : 'none' : 'none',
              opacity: mobileOpen && i === 1 ? 0 : 1,
            }} />
          ))}
        </button>
      )}

      {/* Mobile backdrop */}
      {isMobile && (
        <div
          onClick={() => setMobileOpen(false)}
          style={{
            position: 'fixed', inset: 0, zIndex: 698,
            background: 'rgba(3,5,12,0.8)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            opacity: mobileOpen ? 1 : 0,
            pointerEvents: mobileOpen ? 'all' : 'none',
            transition: 'opacity 0.32s ease',
          }}
        />
      )}

      {/* Hover trigger zone (desktop) */}
      {!isMobile && (
        <div
          onMouseEnter={handleMouseEnterTrigger}
          style={{
            position: 'fixed', top: 0, bottom: 0, width: 44, zIndex: 600, cursor: 'pointer',
            ...triggerEdge,
          }}
        />
      )}

      {/* Sidebar */}
      <div
        ref={sidebarRef}
        onMouseEnter={handleMouseEnterSidebar}
        onMouseLeave={handleMouseLeaveSidebar}
        className={`sidebar-backdrop${isVisible ? ' sidebar-open-glow' : ''}`}
        role="navigation"
        aria-label="Main navigation"
        style={{
          position: 'fixed', top: 0, bottom: 0, [sidebarEdge]: 0,
          width: isMobile ? 'min(300px, 85vw)' : 280,
          background: 'rgba(3,5,12,0.99)',
          borderRight: isRTL ? 'none' : '1px solid rgba(0,180,255,0.1)',
          borderLeft: isRTL ? '1px solid rgba(0,180,255,0.1)' : 'none',
          zIndex: 700,
          display: 'flex', flexDirection: 'column',
          transform: isVisible ? 'translateX(0)' : isRTL ? 'translateX(100%)' : 'translateX(-100%)',
          transition: 'transform 0.44s cubic-bezier(0.16,1,0.3,1)',
          willChange: 'transform',
        }}
      >
        {/* Logo */}
        <div style={{
          padding: '22px 20px 16px',
          borderBottom: '1px solid rgba(0,180,255,0.07)',
          display: 'flex', alignItems: 'center', gap: 12,
          flexShrink: 0,
        }}>
          <AppLogo size={26} />
          <div>
            <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 13, fontWeight: 700, color: '#00B4FF', letterSpacing: '0.04em' }}>
              fazliddin<span style={{ color: 'rgba(0,180,255,0.3)' }}>.dev</span>
            </div>
            <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: 'rgba(0,180,255,0.3)', letterSpacing: '0.2em', marginTop: 2 }}>
              v3.0 · AI POWERED
            </div>
          </div>
          {/* Close button on mobile */}
          {isMobile && (
            <button
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
              style={{
                marginLeft: 'auto', width: 28, height: 28, borderRadius: 6,
                background: 'rgba(240,246,255,0.05)',
                border: '1px solid rgba(240,246,255,0.08)',
                color: 'rgba(240,246,255,0.4)',
                cursor: 'pointer', fontSize: 12,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0,
              }}
            >✕</button>
          )}
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '8px 0', overflowY: 'auto' }}>
          {navItems.map((item, i) => {
            const isActive = pathname === item.href || (pathname?.startsWith(item.href) && item.href !== '/homepage');
            const isHovered = hoveredItem === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => { setOpen(false); setMobileOpen(false); }}
                className="nav-item-link"
              >
                <div
                  className={`nav-item-wrap${isVisible ? ' nav-item-stagger' : ''}`}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 14,
                    padding: '9px 20px', position: 'relative',
                    background: isActive
                      ? 'rgba(0,180,255,0.09)'
                      : isHovered ? 'rgba(0,180,255,0.05)' : 'transparent',
                    transition: 'background 0.18s cubic-bezier(0.16,1,0.3,1)',
                    cursor: 'pointer',
                    animationDelay: `${i * 0.038}s`,
                  }}
                  onMouseEnter={() => setHoveredItem(item.href)}
                  onMouseLeave={() => setHoveredItem(null)}
                >
                  {/* Left accent bar */}
                  <div style={{
                    position: 'absolute',
                    [isRTL ? 'right' : 'left']: 0,
                    top: '15%', bottom: '15%',
                    width: 2, borderRadius: 1,
                    background: 'linear-gradient(180deg, #0066FF, #00B4FF)',
                    transform: isActive ? 'scaleY(1)' : isHovered ? 'scaleY(0.6)' : 'scaleY(0)',
                    opacity: isActive ? 1 : isHovered ? 0.5 : 0,
                    transition: 'transform 0.3s cubic-bezier(0.34,1.56,0.64,1), opacity 0.2s',
                    transformOrigin: 'center',
                    boxShadow: isActive ? '0 0 12px rgba(0,180,255,0.8)' : 'none',
                  }} />

                  {/* Active dot */}
                  {isActive && (
                    <div style={{
                      position: 'absolute',
                      [isRTL ? 'left' : 'right']: 16,
                      width: 5, height: 5, borderRadius: '50%',
                      background: '#00B4FF',
                      boxShadow: '0 0 8px rgba(0,180,255,0.8)',
                    }} />
                  )}

                  {/* Number */}
                  <span style={{
                    fontFamily: '"JetBrains Mono", monospace',
                    fontSize: 9, color: isActive ? 'rgba(0,180,255,0.5)' : 'rgba(0,180,255,0.2)',
                    letterSpacing: '0.1em', minWidth: 20, flexShrink: 0,
                    transition: 'color 0.2s',
                  }}>{item.num}</span>

                  {/* Icon */}
                  <span style={{
                    fontSize: 14,
                    color: isActive ? '#00B4FF' : isHovered ? 'rgba(0,180,255,0.7)' : 'rgba(0,180,255,0.35)',
                    transition: 'color 0.2s, transform 0.2s',
                    transform: isHovered && !isActive ? 'scale(1.15)' : 'scale(1)',
                    display: 'inline-block',
                    flexShrink: 0,
                  }}>{item.icon}</span>

                  {/* Label + desc */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontFamily: '"JetBrains Mono", monospace',
                      fontSize: 12, fontWeight: isActive ? 600 : 400,
                      color: isActive ? '#E8F4FF' : isHovered ? 'rgba(232,244,255,0.85)' : 'rgba(232,244,255,0.55)',
                      letterSpacing: '0.04em',
                      transition: 'color 0.2s',
                      whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                    }}>
                      {t(item.labelKey, item.labelKey.split('.').pop())}
                    </div>
                    <div className="nav-item-desc">{t(item.descKey)}</div>
                  </div>
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Language selector */}
        <div style={{
          padding: '12px 16px',
          borderTop: '1px solid rgba(0,180,255,0.07)',
          flexShrink: 0,
          position: 'relative',
        }}>
          <button
            onClick={() => setLangOpen(!langOpen)}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', gap: 10,
              padding: '9px 12px', borderRadius: 8,
              background: langOpen ? 'rgba(0,180,255,0.07)' : 'rgba(0,180,255,0.03)',
              border: `1px solid ${langOpen ? 'rgba(0,180,255,0.25)' : 'rgba(0,180,255,0.1)'}`,
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(0,180,255,0.07)'; }}
            onMouseLeave={e => { if (!langOpen) (e.currentTarget as HTMLElement).style.background = 'rgba(0,180,255,0.03)'; }}
          >
            <span style={{ fontSize: 16 }}>{languageInfo.flag}</span>
            <div style={{ flex: 1, textAlign: 'left' }}>
              <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 11, color: 'rgba(232,244,255,0.7)', letterSpacing: '0.04em' }}>
                {languageInfo.nativeLabel}
              </div>
              <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: 'rgba(0,180,255,0.35)', letterSpacing: '0.1em' }}>
                {languageInfo.code.toUpperCase()} · {languageInfo.dir.toUpperCase()}
              </div>
            </div>
            <span style={{
              fontSize: 10, color: 'rgba(0,180,255,0.4)',
              transform: langOpen ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.25s cubic-bezier(0.16,1,0.3,1)',
              display: 'inline-block',
            }}>▾</span>
          </button>

          {/* Language dropdown */}
          {langOpen && (
            <div
              className="lang-dropdown-anim"
              style={{
                position: 'absolute',
                bottom: 'calc(100% - 8px)',
                left: 16, right: 16,
                background: 'rgba(5,8,18,0.99)',
                border: '1px solid rgba(0,180,255,0.15)',
                borderRadius: 10,
                overflow: 'hidden',
                boxShadow: '0 -16px 48px rgba(0,0,0,0.6)',
                backdropFilter: 'blur(20px)',
                maxHeight: 280,
                overflowY: 'auto',
                zIndex: 10,
              }}
            >
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  className="sidebar-lang-item"
                  onClick={() => { setLanguage(lang.code); setLangOpen(false); }}
                  style={{
                    width: '100%', display: 'flex', alignItems: 'center', gap: 10,
                    padding: '9px 14px',
                    background: lang.code === language ? 'rgba(0,180,255,0.08)' : 'transparent',
                    border: 'none', cursor: 'pointer',
                    borderBottom: '1px solid rgba(0,180,255,0.05)',
                    transition: 'background 0.15s',
                  }}
                >
                  <span style={{ fontSize: 15 }}>{lang.flag}</span>
                  <div style={{ flex: 1, textAlign: 'left' }}>
                    <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 11, color: lang.code === language ? '#00B4FF' : 'rgba(232,244,255,0.6)', letterSpacing: '0.04em' }}>
                      {lang.nativeLabel}
                    </div>
                    <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: 'rgba(0,180,255,0.3)', letterSpacing: '0.1em' }}>
                      {lang.label}
                    </div>
                  </div>
                  {lang.code === language && (
                    <span style={{ fontSize: 10, color: '#00B4FF' }}>✓</span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* System status footer */}
        <div style={{
          padding: '10px 20px',
          borderTop: '1px solid rgba(0,180,255,0.05)',
          display: 'flex', alignItems: 'center', gap: 8,
          flexShrink: 0,
        }}>
          <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#68D391', boxShadow: '0 0 6px rgba(104,211,145,0.6)', flexShrink: 0 }} />
          <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: 'rgba(104,211,145,0.5)', letterSpacing: '0.15em' }}>
            SYSTEM ONLINE
          </span>
          <div style={{ marginLeft: 'auto', fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: 'rgba(0,180,255,0.25)' }}>
            v3.0
          </div>
        </div>
      </div>
    </>
  );
}
