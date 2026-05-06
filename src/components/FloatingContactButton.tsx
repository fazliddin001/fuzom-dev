'use client';
import React, { useState } from 'react';

export default function FloatingContactButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Overlay */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.45)',
            backdropFilter: 'blur(4px)',
            zIndex: 998,
            transition: 'opacity 0.3s',
          }}
        />
      )}

      {/* Sliding Panel */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          right: open ? 0 : '-420px',
          width: '100%',
          maxWidth: 420,
          height: '100dvh',
          background: 'rgba(5,7,15,0.98)',
          borderLeft: '1px solid rgba(0,180,255,0.18)',
          zIndex: 999,
          display: 'flex',
          flexDirection: 'column',
          padding: '36px 32px 32px',
          transition: 'right 0.4s cubic-bezier(0.16,1,0.3,1)',
          boxShadow: open ? '-8px 0 48px rgba(0,0,0,0.6)' : 'none',
          overflowY: 'auto',
        }}
      >
        {/* Close button */}
        <button
          onClick={() => setOpen(false)}
          aria-label="Close"
          style={{
            position: 'absolute',
            top: 20,
            right: 24,
            background: 'none',
            border: '1px solid rgba(0,180,255,0.2)',
            borderRadius: 8,
            color: 'rgba(0,180,255,0.7)',
            cursor: 'pointer',
            width: 36,
            height: 36,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 18,
            transition: 'all 0.2s',
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLElement).style.borderColor = 'rgba(0,180,255,0.5)';
            (e.currentTarget as HTMLElement).style.color = '#00B4FF';
            (e.currentTarget as HTMLElement).style.background = 'rgba(0,180,255,0.08)';
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLElement).style.borderColor = 'rgba(0,180,255,0.2)';
            (e.currentTarget as HTMLElement).style.color = 'rgba(0,180,255,0.7)';
            (e.currentTarget as HTMLElement).style.background = 'none';
          }}
        >
          ✕
        </button>

        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <div style={{
            fontFamily: 'monospace',
            fontSize: 11,
            color: 'rgba(0,180,255,0.5)',
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            marginBottom: 8,
          }}>
            &gt; fuzom.dev
          </div>
          <h2 style={{
            fontFamily: 'monospace',
            fontSize: 22,
            fontWeight: 700,
            color: '#ffffff',
            margin: 0,
            lineHeight: 1.3,
          }}>
            Let&apos;s Connect
          </h2>
          <p style={{
            fontFamily: 'monospace',
            fontSize: 13,
            color: 'rgba(255,255,255,0.45)',
            margin: '8px 0 0',
            lineHeight: 1.6,
          }}>
            Whether it&apos;s a project, collaboration, or just saying hi — reach out anytime.
          </p>
        </div>

        {/* Divider */}
        <div style={{
          height: 1,
          background: 'linear-gradient(90deg, rgba(0,180,255,0.3), transparent)',
          marginBottom: 28,
        }} />

        {/* Contact Links */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[
            {
              label: 'Email',
              value: 'fazliddin@fuzom.dev',
              icon: '✉',
              href: 'mailto:fazliddin@fuzom.dev',
              color: '#00B4FF',
            },
            {
              label: 'GitHub',
              value: 'github.com/fazliddindev',
              icon: '⌨',
              href: 'https://github.com/fazliddindev',
              color: '#a78bfa',
            },
            {
              label: 'Telegram',
              value: '@fazliddindev',
              icon: '✈',
              href: 'https://t.me/fazliddindev',
              color: '#34d399',
            },
            {
              label: 'LinkedIn',
              value: 'linkedin/fazliddindev',
              icon: '◈',
              href: 'https://linkedin.com/in/fazliddindev',
              color: '#60a5fa',
            },
          ].map((item) => (
            <a
              key={item.label}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                padding: '14px 16px',
                borderRadius: 10,
                border: '1px solid rgba(255,255,255,0.06)',
                background: 'rgba(255,255,255,0.03)',
                textDecoration: 'none',
                transition: 'all 0.2s',
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.background = 'rgba(0,180,255,0.07)';
                (e.currentTarget as HTMLElement).style.borderColor = 'rgba(0,180,255,0.2)';
                (e.currentTarget as HTMLElement).style.transform = 'translateX(-4px)';
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.03)';
                (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.06)';
                (e.currentTarget as HTMLElement).style.transform = 'translateX(0)';
              }}
            >
              <span style={{
                width: 36,
                height: 36,
                borderRadius: 8,
                background: `${item.color}18`,
                border: `1px solid ${item.color}33`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 16,
                color: item.color,
                flexShrink: 0,
                fontFamily: 'monospace',
              }}>
                {item.icon}
              </span>
              <div>
                <div style={{
                  fontFamily: 'monospace',
                  fontSize: 10,
                  color: 'rgba(255,255,255,0.35)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  marginBottom: 2,
                }}>
                  {item.label}
                </div>
                <div style={{
                  fontFamily: 'monospace',
                  fontSize: 13,
                  color: 'rgba(255,255,255,0.8)',
                }}>
                  {item.value}
                </div>
              </div>
              <span style={{
                marginLeft: 'auto',
                color: 'rgba(255,255,255,0.2)',
                fontSize: 12,
                fontFamily: 'monospace',
              }}>
                →
              </span>
            </a>
          ))}
        </div>

        {/* Footer */}
        <div style={{
          marginTop: 'auto',
          paddingTop: 28,
          borderTop: '1px solid rgba(255,255,255,0.05)',
        }}>
          <p style={{
            fontFamily: 'monospace',
            fontSize: 11,
            color: 'rgba(255,255,255,0.2)',
            margin: 0,
            textAlign: 'center',
          }}>
            fuzom.dev — open to work & collabs
          </p>
        </div>
      </div>

      {/* Floating Trigger Button */}
      <button
        onClick={() => setOpen(true)}
        aria-label="Contact me"
        style={{
          position: 'fixed',
          bottom: 32,
          right: 28,
          zIndex: 997,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '0 18px',
          height: 44,
          borderRadius: 22,
          background: 'rgba(5,7,15,0.97)',
          border: '1px solid rgba(0,180,255,0.3)',
          cursor: 'pointer',
          color: '#00B4FF',
          fontFamily: 'monospace',
          fontSize: 13,
          fontWeight: 600,
          letterSpacing: '0.05em',
          boxShadow: '0 4px 20px rgba(0,180,255,0.15), 0 2px 8px rgba(0,0,0,0.5)',
          backdropFilter: 'blur(12px)',
          transition: 'all 0.25s cubic-bezier(0.16,1,0.3,1)',
        }}
        onMouseEnter={e => {
          const el = e.currentTarget as HTMLElement;
          el.style.borderColor = 'rgba(0,180,255,0.6)';
          el.style.boxShadow = '0 0 24px rgba(0,180,255,0.3), 0 4px 20px rgba(0,180,255,0.15), 0 2px 8px rgba(0,0,0,0.5)';
          el.style.transform = 'translateY(-2px) scale(1.03)';
          el.style.background = 'rgba(0,180,255,0.1)';
        }}
        onMouseLeave={e => {
          const el = e.currentTarget as HTMLElement;
          el.style.borderColor = 'rgba(0,180,255,0.3)';
          el.style.boxShadow = '0 4px 20px rgba(0,180,255,0.15), 0 2px 8px rgba(0,0,0,0.5)';
          el.style.transform = 'translateY(0) scale(1)';
          el.style.background = 'rgba(5,7,15,0.97)';
        }}
      >
        <span style={{ fontSize: 15 }}>◈</span>
        Contact
      </button>
    </>
  );
}
