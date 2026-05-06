'use client';
import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

interface StatusBanner {
  id: string;
  type: 'ai' | 'translation' | 'data';
  message: string;
  dismissible: boolean;
}

// Global banner store (simple pub/sub for cross-component communication)
type BannerListener = (banners: StatusBanner[]) => void;
const listeners = new Set<BannerListener>();
let activeBanners: StatusBanner[] = [];

export function showStatusBanner(banner: Omit<StatusBanner, 'id'>) {
  const id = `${banner.type}-${Date.now()}`;
  // Deduplicate by type
  activeBanners = activeBanners.filter(b => b.type !== banner.type);
  activeBanners = [...activeBanners, { ...banner, id }];
  listeners.forEach(l => l([...activeBanners]));
}

export function clearStatusBanner(type: StatusBanner['type']) {
  activeBanners = activeBanners.filter(b => b.type !== type);
  listeners.forEach(l => l([...activeBanners]));
}

export function clearAllStatusBanners() {
  activeBanners = [];
  listeners.forEach(l => l([]));
}

export default function SystemStatusBanner() {
  const { translationError } = useLanguage();
  const [banners, setBanners] = useState<StatusBanner[]>([]);
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());

  useEffect(() => {
    const listener: BannerListener = (b) => setBanners([...b]);
    listeners.add(listener);
    setBanners([...activeBanners]);
    return () => { listeners.delete(listener); };
  }, []);

  // Show translation error banner automatically
  useEffect(() => {
    if (translationError) {
      showStatusBanner({
        type: 'translation',
        message: 'Translation incomplete for this section. Showing English fallback.',
        dismissible: true,
      });
    } else {
      clearStatusBanner('translation');
    }
  }, [translationError]);

  const visibleBanners = banners.filter(b => !dismissed.has(b.id));
  if (visibleBanners.length === 0) return null;

  const bannerColors: Record<StatusBanner['type'], { bg: string; border: string; text: string; icon: string }> = {
    ai: { bg: 'rgba(255,184,0,0.06)', border: 'rgba(255,184,0,0.2)', text: '#FFB800', icon: '⚠' },
    translation: { bg: 'rgba(255,184,0,0.04)', border: 'rgba(255,184,0,0.15)', text: 'rgba(255,184,0,0.8)', icon: '◎' },
    data: { bg: 'rgba(255,80,80,0.06)', border: 'rgba(255,80,80,0.2)', text: '#FF6060', icon: '⚠' },
  };

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 9000, display: 'flex', flexDirection: 'column', gap: 0, pointerEvents: 'none' }}>
      {visibleBanners.map(banner => {
        const colors = bannerColors[banner.type];
        return (
          <div
            key={banner.id}
            style={{
              background: colors.bg,
              borderBottom: `1px solid ${colors.border}`,
              padding: '8px 20px',
              display: 'flex', alignItems: 'center', gap: 10,
              backdropFilter: 'blur(8px)',
              pointerEvents: 'auto',
            }}
          >
            <span style={{ fontSize: 12, color: colors.text, flexShrink: 0 }}>{colors.icon}</span>
            <span style={{ fontSize: 11, color: colors.text, fontFamily: '"JetBrains Mono", monospace', letterSpacing: '0.04em', flex: 1 }}>
              {banner.message}
            </span>
            {banner.dismissible && (
              <button
                onClick={() => setDismissed(prev => new Set([...prev, banner.id]))}
                style={{ background: 'none', border: 'none', color: colors.text, cursor: 'pointer', fontSize: 12, opacity: 0.6, padding: '0 4px', flexShrink: 0 }}
                aria-label="Dismiss"
              >
                ✕
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
