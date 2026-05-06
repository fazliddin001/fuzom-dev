'use client';
import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [locked, setLocked] = useState(false);
  const [lockTimer, setLockTimer] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [focused, setFocused] = useState<'email' | 'password' | null>(null);
  const lockIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { signIn, user, loading: authLoading } = useAuth();
  const router = useRouter();

  // Redirect if already authenticated
  useEffect(() => {
    if (!authLoading && user) {
      router.replace('/admin');
    }
  }, [user, authLoading, router]);

  // Lock timer countdown
  useEffect(() => {
    if (locked && lockTimer > 0) {
      lockIntervalRef.current = setInterval(() => {
        setLockTimer(prev => {
          if (prev <= 1) {
            setLocked(false);
            setAttempts(0);
            setError('');
            if (lockIntervalRef.current) clearInterval(lockIntervalRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (lockIntervalRef.current) clearInterval(lockIntervalRef.current);
    };
  }, [locked]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (locked || loading) return;
    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await signIn(email.trim(), password);
      router.push('/admin');
    } catch (err: any) {
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);

      // Rate limiting: lock after 5 failed attempts for 60 seconds
      if (newAttempts >= 5) {
        setLocked(true);
        setLockTimer(60);
        setError('Too many failed attempts. Access locked for 60 seconds.');
      } else {
        const msg = err?.message || '';
        if (msg.includes('Invalid login credentials') || msg.includes('invalid_credentials')) {
          setError(`Invalid email or password. ${5 - newAttempts} attempt${5 - newAttempts !== 1 ? 's' : ''} remaining.`);
        } else if (msg.includes('Email not confirmed')) {
          setError('Email not confirmed. Please verify your email address.');
        } else if (msg.includes('Too many requests')) {
          setError('Too many requests. Please wait before trying again.');
        } else {
          setError('Authentication failed. Please check your credentials.');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div style={{
        minHeight: '100vh', background: '#030712',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: '"JetBrains Mono", monospace',
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 24, color: '#00B4FF', marginBottom: 12, animation: 'spin 1s linear infinite' }}>◐</div>
          <div style={{ fontSize: 11, letterSpacing: '0.2em', color: 'rgba(0,180,255,0.5)' }}>INITIALIZING...</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: '#030712',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: '"JetBrains Mono", monospace',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Animated grid background */}
      <div style={{
        position: 'fixed', inset: 0,
        backgroundImage: 'linear-gradient(rgba(0,180,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(0,180,255,0.025) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
        pointerEvents: 'none',
      }} />

      {/* Radial glow */}
      <div style={{
        position: 'fixed',
        top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 600, height: 600,
        background: 'radial-gradient(circle, rgba(0,100,255,0.06) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div style={{
        width: '100%', maxWidth: 440,
        padding: '0 24px',
        position: 'relative', zIndex: 1,
      }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          {/* Logo mark */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 52, height: 52,
            border: '1px solid rgba(0,180,255,0.2)',
            borderRadius: 12,
            marginBottom: 20,
            background: 'rgba(0,180,255,0.05)',
            position: 'relative',
          }}>
            <span style={{ fontSize: 22, color: '#00B4FF' }}>◈</span>
            <div style={{
              position: 'absolute', inset: -1,
              borderRadius: 12,
              background: 'linear-gradient(135deg, rgba(0,180,255,0.15), transparent)',
              pointerEvents: 'none',
            }} />
          </div>

          <div style={{
            display: 'inline-block',
            padding: '4px 14px',
            border: '1px solid rgba(0,180,255,0.15)',
            borderRadius: 2,
            fontSize: 9,
            letterSpacing: '0.35em',
            color: 'rgba(0,180,255,0.5)',
            marginBottom: 16,
          }}>
            RESTRICTED ACCESS
          </div>

          <h1 style={{
            fontSize: 22,
            fontWeight: 700,
            color: '#E8F4FF',
            letterSpacing: '0.04em',
            marginBottom: 6,
            lineHeight: 1.2,
          }}>
            Admin Control Panel
          </h1>
          <p style={{
            fontSize: 11,
            color: 'rgba(232,244,255,0.3)',
            letterSpacing: '0.08em',
          }}>
            fazliddin.dev · system access
          </p>
        </div>

        {/* Login card */}
        <div style={{
          background: 'rgba(8, 12, 28, 0.95)',
          border: '1px solid rgba(0,180,255,0.12)',
          borderRadius: 12,
          padding: '32px 32px 28px',
          backdropFilter: 'blur(20px)',
          boxShadow: '0 24px 64px rgba(0,0,0,0.5), 0 0 0 1px rgba(0,180,255,0.05)',
          position: 'relative',
          overflow: 'hidden',
        }}>
          {/* Top accent line */}
          <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, height: 1,
            background: 'linear-gradient(90deg, transparent, rgba(0,180,255,0.4), transparent)',
          }} />

          {/* Lock state banner */}
          {locked && (
            <div style={{
              background: 'rgba(255,64,64,0.08)',
              border: '1px solid rgba(255,64,64,0.2)',
              borderRadius: 6,
              padding: '12px 16px',
              marginBottom: 24,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
            }}>
              <span style={{ fontSize: 14, color: '#FF4040' }}>⊘</span>
              <div>
                <div style={{ fontSize: 11, color: '#FF6060', fontWeight: 600, marginBottom: 2 }}>ACCESS LOCKED</div>
                <div style={{ fontSize: 10, color: 'rgba(255,96,96,0.7)' }}>
                  Retry in {lockTimer}s — too many failed attempts
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleLogin} noValidate>
            {/* Email field */}
            <div style={{ marginBottom: 18 }}>
              <label style={{
                display: 'block',
                fontSize: 9,
                letterSpacing: '0.25em',
                color: focused === 'email' ? 'rgba(0,180,255,0.8)' : 'rgba(0,180,255,0.5)',
                marginBottom: 8,
                transition: 'color 0.2s',
              }}>
                EMAIL ADDRESS
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(''); }}
                  onFocus={() => setFocused('email')}
                  onBlur={() => setFocused(null)}
                  disabled={loading || locked}
                  autoComplete="email"
                  style={{
                    width: '100%',
                    background: focused === 'email' ? 'rgba(0,180,255,0.06)' : 'rgba(0,180,255,0.03)',
                    border: `1px solid ${focused === 'email' ? 'rgba(0,180,255,0.35)' : 'rgba(0,180,255,0.12)'}`,
                    borderRadius: 6,
                    padding: '11px 14px 11px 40px',
                    color: '#E8F4FF',
                    fontFamily: '"JetBrains Mono", monospace',
                    fontSize: 13,
                    outline: 'none',
                    transition: 'all 0.2s',
                    opacity: locked ? 0.5 : 1,
                    boxSizing: 'border-box',
                  }}
                  placeholder="admin@example.com"
                  required
                />
                <span style={{
                  position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)',
                  fontSize: 13, color: focused === 'email' ? 'rgba(0,180,255,0.7)' : 'rgba(0,180,255,0.35)',
                  transition: 'color 0.2s', pointerEvents: 'none',
                }}>@</span>
              </div>
            </div>

            {/* Password field */}
            <div style={{ marginBottom: 24 }}>
              <label style={{
                display: 'block',
                fontSize: 9,
                letterSpacing: '0.25em',
                color: focused === 'password' ? 'rgba(0,180,255,0.8)' : 'rgba(0,180,255,0.5)',
                marginBottom: 8,
                transition: 'color 0.2s',
              }}>
                PASSWORD
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(''); }}
                  onFocus={() => setFocused('password')}
                  onBlur={() => setFocused(null)}
                  disabled={loading || locked}
                  autoComplete="current-password"
                  style={{
                    width: '100%',
                    background: focused === 'password' ? 'rgba(0,180,255,0.06)' : 'rgba(0,180,255,0.03)',
                    border: `1px solid ${focused === 'password' ? 'rgba(0,180,255,0.35)' : 'rgba(0,180,255,0.12)'}`,
                    borderRadius: 6,
                    padding: '11px 44px 11px 40px',
                    color: '#E8F4FF',
                    fontFamily: '"JetBrains Mono", monospace',
                    fontSize: 13,
                    outline: 'none',
                    transition: 'all 0.2s',
                    opacity: locked ? 0.5 : 1,
                    boxSizing: 'border-box',
                  }}
                  placeholder="••••••••••••"
                  required
                />
                <span style={{
                  position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)',
                  fontSize: 12, color: focused === 'password' ? 'rgba(0,180,255,0.7)' : 'rgba(0,180,255,0.35)',
                  transition: 'color 0.2s', pointerEvents: 'none',
                }}>◉</span>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer',
                    fontSize: 11, color: 'rgba(0,180,255,0.4)',
                    padding: '2px 4px',
                    transition: 'color 0.2s',
                  }}
                  tabIndex={-1}
                >
                  {showPassword ? 'HIDE' : 'SHOW'}
                </button>
              </div>
            </div>

            {/* Error message */}
            {error && !locked && (
              <div style={{
                background: 'rgba(255,64,64,0.06)',
                border: '1px solid rgba(255,64,64,0.18)',
                borderRadius: 6,
                padding: '10px 14px',
                marginBottom: 20,
                display: 'flex',
                alignItems: 'flex-start',
                gap: 8,
              }}>
                <span style={{ fontSize: 12, color: '#FF6060', flexShrink: 0, marginTop: 1 }}>✗</span>
                <span style={{ fontSize: 11, color: 'rgba(255,96,96,0.85)', lineHeight: 1.5 }}>{error}</span>
              </div>
            )}

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading || locked}
              style={{
                width: '100%',
                padding: '13px',
                background: loading
                  ? 'rgba(0,180,255,0.08)'
                  : locked
                  ? 'rgba(255,64,64,0.06)'
                  : 'rgba(0,180,255,0.12)',
                border: `1px solid ${locked ? 'rgba(255,64,64,0.2)' : 'rgba(0,180,255,0.3)'}`,
                borderRadius: 6,
                color: loading ? 'rgba(0,180,255,0.5)' : locked ? 'rgba(255,96,96,0.5)' : '#00B4FF',
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: '0.25em',
                cursor: loading || locked ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s',
                position: 'relative',
                overflow: 'hidden',
              }}
              onMouseEnter={e => {
                if (!loading && !locked) {
                  (e.currentTarget as HTMLElement).style.background = 'rgba(0,180,255,0.18)';
                  (e.currentTarget as HTMLElement).style.borderColor = 'rgba(0,180,255,0.5)';
                }
              }}
              onMouseLeave={e => {
                if (!loading && !locked) {
                  (e.currentTarget as HTMLElement).style.background = 'rgba(0,180,255,0.12)';
                  (e.currentTarget as HTMLElement).style.borderColor = 'rgba(0,180,255,0.3)';
                }
              }}
            >
              {loading ? (
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  <span style={{ display: 'inline-block', animation: 'spin 1s linear infinite' }}>◐</span>
                  AUTHENTICATING...
                </span>
              ) : locked ? (
                `⊘ LOCKED · ${lockTimer}s`
              ) : (
                '→ ACCESS SYSTEM'
              )}
            </button>
          </form>

          {/* Attempt indicator */}
          {attempts > 0 && attempts < 5 && !locked && (
            <div style={{
              marginTop: 16,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}>
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  style={{
                    width: 6, height: 6, borderRadius: '50%',
                    background: i < attempts ? 'rgba(255,80,80,0.6)' : 'rgba(0,180,255,0.15)',
                    transition: 'background 0.3s',
                  }}
                />
              ))}
              <span style={{ fontSize: 9, color: 'rgba(255,96,96,0.5)', marginLeft: 4, letterSpacing: '0.1em' }}>
                {attempts}/5 ATTEMPTS
              </span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{
          textAlign: 'center',
          marginTop: 24,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          alignItems: 'center',
        }}>
          <p style={{
            fontSize: 9,
            color: 'rgba(232,244,255,0.15)',
            letterSpacing: '0.12em',
          }}>
            UNAUTHORIZED ACCESS IS PROHIBITED
          </p>
          <p style={{
            fontSize: 9,
            color: 'rgba(232,244,255,0.1)',
            letterSpacing: '0.08em',
          }}>
            All access attempts are logged and monitored
          </p>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
