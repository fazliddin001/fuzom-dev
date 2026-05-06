'use client';
import React, { useEffect, useState } from 'react';

const bootLines = [
  { text: '> Initializing system...', delay: 200, color: 'rgba(232,244,255,0.4)' },
  { text: '> Loading kernel modules...', delay: 600, color: 'rgba(232,244,255,0.4)' },
  { text: '> Mounting filesystem...', delay: 1000, color: 'rgba(232,244,255,0.4)' },
  { text: '> Checking network interfaces...', delay: 1400, color: 'rgba(232,244,255,0.4)' },
  { text: '', delay: 1700, color: '' },
  { text: '> Accessing system...', delay: 1900, color: '#00B4FF' },
  { text: '> Initializing developer environment...', delay: 2400, color: '#00B4FF' },
  { text: '> Loading Fazliddin portfolio...', delay: 2800, color: '#00B4FF' },
  { text: '', delay: 3100, color: '' },
  { text: '> Authentication: FAZLIDDIN_DEV ✓', delay: 3300, color: '#60CFFF' },
  { text: '> Status: 2.5 years of learning loaded', delay: 3700, color: '#60CFFF' },
  { text: '', delay: 4000, color: '' },
  { text: '> System ready.', delay: 4200, color: '#00B4FF' },
  { text: '> Launching interface...', delay: 4700, color: '#0EA5E9' },
];

interface BootScreenProps {
  onComplete: () => void;
}

export default function BootScreen({ onComplete }: BootScreenProps) {
  const [visibleLines, setVisibleLines] = useState<number[]>([]);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];

    bootLines.forEach((line, idx) => {
      const t = setTimeout(() => {
        setVisibleLines((prev) => [...prev, idx]);
      }, line.delay);
      timers.push(t);
    });

    const exitTimer = setTimeout(() => {
      setDone(true);
      setTimeout(onComplete, 600);
    }, 5400);
    timers.push(exitTimer);

    return () => timers.forEach(clearTimeout);
  }, [onComplete]);

  return (
    <div
      id="boot-screen"
      style={{
        position: 'fixed',
        inset: 0,
        background: '#030610',
        zIndex: 10000,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'flex-start',
        padding: '60px',
        transition: 'opacity 0.6s ease',
        opacity: done ? 0 : 1,
        pointerEvents: done ? 'none' : 'all',
      }}
    >
      {/* Corner decoration */}
      <div style={{
        position: 'absolute', top: 20, right: 20,
        fontFamily: '"JetBrains Mono", monospace',
        fontSize: 10,
        color: 'rgba(0,180,255,0.3)',
        letterSpacing: '0.2em',
      }}>
        FAZLIDDIN_OS v2.5.0
      </div>

      {/* Glow effect */}
      <div style={{
        position: 'absolute',
        top: '30%', left: '20%',
        width: 400, height: 400,
        background: 'radial-gradient(circle, rgba(0,180,255,0.04) 0%, transparent 70%)',
        borderRadius: '50%',
        pointerEvents: 'none',
      }} />

      <div style={{ maxWidth: 700 }}>
        {/* Header ASCII art */}
        <div style={{ marginBottom: 32 }}>
          <pre style={{
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: 11,
            color: 'rgba(0,180,255,0.5)',
            lineHeight: 1.3,
          }}>{`
 ███████╗ █████╗ ███████╗
 ██╔════╝██╔══██╗╚════██║
 █████╗  ███████║    ██╔╝
 ██╔══╝  ██╔══██║   ██╔╝ 
 ██║     ██║  ██║  ██║   
 ╚═╝     ╚═╝  ╚═╝  ╚═╝   `}</pre>
        </div>

        {/* Boot lines */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {bootLines.map((line, idx) => (
            <div
              key={idx}
              style={{
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: 13,
                color: line.color || 'transparent',
                opacity: visibleLines.includes(idx) ? 1 : 0,
                transform: visibleLines.includes(idx) ? 'translateX(0)' : 'translateX(-10px)',
                transition: 'opacity 0.3s ease, transform 0.3s ease',
                minHeight: line.text ? '20px' : '8px',
              }}
            >
              {line.text}
            </div>
          ))}

          {/* Blinking cursor */}
          <span style={{
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: 13,
            color: '#00B4FF',
          }} className="cursor-blink">█</span>
        </div>
      </div>
    </div>
  );
}