'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { trackPageView } from '@/lib/analytics';
import FloatingContactButton from '@/components/FloatingContactButton';

// Debounce helper to avoid duplicate tracking on fast navigations
let lastTrackedPath = '';
let trackTimeout: ReturnType<typeof setTimeout> | null = null;

export default function GlobalUX() {
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [pageReady, setPageReady] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    // Small delay to allow page to render before showing
    const t = setTimeout(() => setPageReady(true), 100);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 600);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);

  // Track page views on route change (debounced, deduplicated)
  useEffect(() => {
    if (!pathname || pathname.startsWith('/admin')) return;
    if (trackTimeout) clearTimeout(trackTimeout);
    trackTimeout = setTimeout(() => {
      if (pathname !== lastTrackedPath) {
        lastTrackedPath = pathname;
        trackPageView({ page: pathname });
      }
    }, 800);
    return () => {
      if (trackTimeout) clearTimeout(trackTimeout);
    };
  }, [pathname]);

  // Section reveal observer — re-observe on every pathname change
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    const observe = () => {
      document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .stagger-children').forEach((el) => {
        observer.observe(el);
      });
    };

    observe();
    const timer = setTimeout(observe, 300);
    const timer2 = setTimeout(observe, 800);

    return () => {
      observer.disconnect();
      clearTimeout(timer);
      clearTimeout(timer2);
    };
  }, [pathname]);

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  if (pathname?.startsWith('/admin')) return null;

  return (
    <>
      {/* Back to top button */}
      <button
        onClick={scrollToTop}
        aria-label="Back to top"
        style={{
          position: 'fixed',
          bottom: 92,
          right: 28,
          zIndex: 748,
          width: 40, height: 40,
          borderRadius: '50%',
          background: 'rgba(5,7,15,0.97)',
          border: '1px solid rgba(0,180,255,0.18)',
          cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 14, color: 'rgba(0,180,255,0.7)',
          boxShadow: '0 4px 16px rgba(0,0,0,0.4)',
          backdropFilter: 'blur(12px)',
          opacity: showBackToTop ? 1 : 0,
          transform: showBackToTop ? 'translateY(0) scale(1)' : 'translateY(10px) scale(0.85)',
          transition: 'opacity 0.3s cubic-bezier(0.16,1,0.3,1), transform 0.3s cubic-bezier(0.16,1,0.3,1), border-color 0.2s, box-shadow 0.2s',
          pointerEvents: showBackToTop ? 'all' : 'none',
        }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLElement).style.borderColor = 'rgba(0,180,255,0.4)';
          (e.currentTarget as HTMLElement).style.boxShadow = '0 0 16px rgba(0,180,255,0.2), 0 4px 16px rgba(0,0,0,0.4)';
          (e.currentTarget as HTMLElement).style.color = '#00B4FF';
          (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px) scale(1.05)';
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLElement).style.borderColor = 'rgba(0,180,255,0.18)';
          (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 16px rgba(0,0,0,0.4)';
          (e.currentTarget as HTMLElement).style.color = 'rgba(0,180,255,0.7)';
          (e.currentTarget as HTMLElement).style.transform = 'translateY(0) scale(1)';
        }}
      >
        ↑
      </button>
      <FloatingContactButton />
    </>
  );
}
