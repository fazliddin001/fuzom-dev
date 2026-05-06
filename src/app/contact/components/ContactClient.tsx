'use client';
import React, { useEffect, useState, useRef } from 'react';
import Sidebar from '@/components/Sidebar';
import Footer from '@/components/Footer';
import { useLanguage } from '@/contexts/LanguageContext';

export default function ContactClient() {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [termLines, setTermLines] = useState([
    { type: 'system', text: 'Fuzom Contact Terminal v1.0.0' },
    { type: 'system', text: 'Type "help" for available commands' },
    { type: 'divider', text: '─'.repeat(48) },
  ]);
  const [termInput, setTermInput] = useState('');
  const termEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) e.target.classList.add('visible');
      }),
      { threshold: 0.1 }
    );
    document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    termEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [termLines]);

  const handleTermCommand = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter') return;
    const cmd = termInput.trim().toLowerCase();
    const newLines = [...termLines, { type: 'input', text: `> ${termInput}` }];

    if (cmd === 'help') {
      newLines.push(
        { type: 'output', text: 'Available commands:' },
        { type: 'output', text: '  whoami        — learn about Fazliddin' },
        { type: 'output', text: '  skills        — view tech stack' },
        { type: 'output', text: '  projects      — list projects' },
        { type: 'output', text: '  status        — current availability' },
        { type: 'output', text: '  clear         — clear terminal' },
      );
    } else if (cmd === 'whoami') {
      newLines.push(
        { type: 'output', text: 'Fazliddin — Full-stack developer' },
        { type: 'output', text: 'Location: Tashkent, Uzbekistan' },
        { type: 'output', text: 'Experience: 2.5 years self-taught' },
      );
    } else if (cmd === 'skills') {
      newLines.push(
        { type: 'output', text: 'Stack: React, Next.js, TypeScript' },
        { type: 'output', text: 'Tools: Git, Figma, GSAP, Three.js' },
        { type: 'output', text: 'DB: PostgreSQL, REST APIs' },
      );
    } else if (cmd === 'projects') {
      newLines.push(
        { type: 'output', text: '→ DevTrack (live)' },
        { type: 'output', text: '→ WeatherNow (live)' },
        { type: 'output', text: '→ BlogEngine (wip)' },
        { type: 'output', text: '→ PixelCraft (live)' },
        { type: 'output', text: 'See /projects for full list' },
      );
    } else if (cmd === 'status') {
      newLines.push(
        { type: 'success', text: `● ${t('contact.available', 'OPEN TO WORK')}` },
        { type: 'output', text: 'Seeking: Junior / mid-level frontend or full-stack role' },
        { type: 'output', text: 'Available: Immediately' },
      );
    } else if (cmd === 'clear') {
      setTermLines([
        { type: 'system', text: 'Fuzom Contact Terminal v1.0.0' },
        { type: 'system', text: 'Type "help" for available commands' },
        { type: 'divider', text: '─'.repeat(48) },
      ]);
      setTermInput('');
      return;
    } else if (cmd === '') {
      // do nothing
    } else {
      newLines.push({ type: 'error', text: `Command not found: ${cmd}. Type "help"` });
    }

    setTermLines(newLines);
    setTermInput('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    await new Promise((r) => setTimeout(r, 1800));
    setSending(false);
    setSubmitted(true);
  };

  const socialLinks = [
    { label: 'GitHub', command: 'open github.com/fazliddin', href: 'https://github.com', color: '#E8F4E8' },
    { label: 'LinkedIn', command: 'open linkedin.com/in/fazliddin', href: 'https://linkedin.com', color: '#00D4FF' },
    { label: 'Twitter/X', command: 'open twitter.com/fuzom', href: 'https://twitter.com', color: '#00D4FF' },
    { label: 'Email', command: 'mailto fazliddin@dev.uz', href: 'mailto:fazliddin@dev.uz', color: '#00B4FF' },
  ];

  const termLineColors: Record<string, string> = {
    system: 'rgba(0,212,255,0.7)',
    divider: 'rgba(0,180,255,0.15)',
    input: '#00B4FF',
    output: 'rgba(232,244,232,0.65)',
    error: '#FF3B3B',
    success: '#00B4FF',
  };

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
      <Sidebar />

      {/* Page header */}
      <section style={{ paddingTop: 120, paddingBottom: 60, paddingLeft: 32, paddingRight: 32, maxWidth: 1280, margin: '0 auto' }}>
        <div className="section-tag" style={{ marginBottom: 16 }}>{t('contact.tag', 'contact.init')}</div>
        <h1 style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 'clamp(2.5rem, 6vw, 5rem)', fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1, marginBottom: 16 }}>
          {t('contact.title', 'Contact')} <span className="gradient-text">Me</span>
        </h1>
        <p style={{ fontSize: 15, color: 'rgba(232,244,255,0.55)', maxWidth: 520, lineHeight: 1.8 }}>
          {t('contact.subtitle', "Let's build something together")}
        </p>
      </section>

      {/* Main grid */}
      <section style={{ maxWidth: 1280, margin: '0 auto', padding: '0 32px 100px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, alignItems: 'start' }}>

        {/* Left: Contact form */}
        <div className="reveal-left">
          <div className="terminal-window">
            <div className="terminal-titlebar">
              <div className="terminal-dot" style={{ background: '#FF5F57' }} />
              <div className="terminal-dot" style={{ background: '#FEBC2E' }} />
              <div className="terminal-dot" style={{ background: '#28C840' }} />
              <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 11, color: 'rgba(232,244,255,0.4)', marginLeft: 8 }}>send_message.sh</span>
            </div>

            {submitted ? (
              <div style={{ padding: '48px 28px', textAlign: 'center' }}>
                <div style={{ fontSize: 48, marginBottom: 20 }}>✓</div>
                <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 16, color: '#00B4FF', marginBottom: 12 }}>
                  {t('contact.form.sent', 'Message sent!')}
                </div>
                <div style={{ fontSize: 13, color: 'rgba(232,244,255,0.5)', lineHeight: 1.7 }}>
                  {t('contact.response', 'Usually responds within 24 hours')}
                </div>
                <button
                  onClick={() => { setSubmitted(false); setFormData({ name: '', email: '', subject: '', message: '' }); }}
                  style={{ marginTop: 24, fontFamily: '"JetBrains Mono", monospace', fontSize: 11, padding: '10px 20px', background: 'transparent', border: '1px solid rgba(0,180,255,0.3)', borderRadius: 4, color: '#00B4FF', cursor: 'pointer' }}
                >
                  {t('common.back', 'Back')}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: 20 }}>
                {[
                  { key: 'name', labelKey: 'contact.form.name', placeholderKey: 'contact.form.name.placeholder', type: 'text' },
                  { key: 'email', labelKey: 'contact.form.email', placeholderKey: 'contact.form.email.placeholder', type: 'email' },
                  { key: 'subject', labelKey: 'contact.form.subject', placeholderKey: 'contact.form.subject.placeholder', type: 'text' },
                  { key: 'message', labelKey: 'contact.form.message', placeholderKey: 'contact.form.message.placeholder', type: 'textarea' },
                ].map((field) => (
                  <div key={field.key}>
                    <label style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 10, color: 'rgba(0,180,255,0.6)', letterSpacing: '0.15em', textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>
                      {t(field.labelKey)}
                    </label>
                    {field.type === 'textarea' ? (
                      <textarea
                        value={formData[field.key as keyof typeof formData]}
                        onChange={e => setFormData(prev => ({ ...prev, [field.key]: e.target.value }))}
                        placeholder={t(field.placeholderKey)}
                        required
                        rows={4}
                        style={{ width: '100%', background: 'rgba(0,180,255,0.03)', border: '1px solid rgba(0,180,255,0.15)', borderRadius: 4, padding: '10px 14px', color: '#E8F4FF', fontFamily: '"JetBrains Mono", monospace', fontSize: 13, outline: 'none', resize: 'vertical', boxSizing: 'border-box' }}
                      />
                    ) : (
                      <input
                        type={field.type}
                        value={formData[field.key as keyof typeof formData]}
                        onChange={e => setFormData(prev => ({ ...prev, [field.key]: e.target.value }))}
                        placeholder={t(field.placeholderKey)}
                        required
                        style={{ width: '100%', background: 'rgba(0,180,255,0.03)', border: '1px solid rgba(0,180,255,0.15)', borderRadius: 4, padding: '10px 14px', color: '#E8F4FF', fontFamily: '"JetBrains Mono", monospace', fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
                      />
                    )}
                  </div>
                ))}
                <button
                  type="submit"
                  disabled={sending}
                  style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 11, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', padding: '12px 24px', background: sending ? 'rgba(0,180,255,0.1)' : '#00B4FF', color: sending ? '#00B4FF' : '#030610', border: 'none', borderRadius: 4, cursor: sending ? 'not-allowed' : 'pointer', transition: 'all 0.2s' }}
                >
                  {sending ? t('contact.form.sending', 'Sending...') : t('contact.form.send', 'Send Message')}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Right: Social + Terminal */}
        <div className="reveal-right" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Social links */}
          <div>
            <div className="section-tag" style={{ marginBottom: 20 }}>{t('contact.social.tag', 'social_links[]')}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {socialLinks.map((link) => (
                <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '14px 20px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, transition: 'border-color 0.2s, background 0.2s', cursor: 'pointer' }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'rgba(0,180,255,0.3)'; (e.currentTarget as HTMLElement).style.background = 'rgba(0,180,255,0.04)'; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLElement).style.background = 'var(--bg-card)'; }}
                  >
                    <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 13, fontWeight: 600, color: '#E8F4FF', minWidth: 80 }}>{link.label}</span>
                    <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 10, color: 'rgba(0,180,255,0.4)', letterSpacing: '0.05em' }}>{link.command}</span>
                    <span style={{ marginLeft: 'auto', color: '#00B4FF', fontSize: 12 }}>→</span>
                  </div>
                </a>
              ))}
            </div>
          </div>

          {/* Interactive terminal */}
          <div>
            <div className="section-tag" style={{ marginBottom: 20 }}>{t('contact.terminal.tag', 'interactive_terminal')}</div>
            <div className="terminal-window">
              <div className="terminal-titlebar">
                <div className="terminal-dot" style={{ background: '#FF5F57' }} />
                <div className="terminal-dot" style={{ background: '#FEBC2E' }} />
                <div className="terminal-dot" style={{ background: '#28C840' }} />
                <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 11, color: 'rgba(232,244,255,0.4)', marginLeft: 8 }}>terminal</span>
              </div>
              <div style={{ padding: '16px 20px', height: 220, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 4 }}>
                {termLines.map((line, i) => (
                  <div key={i} style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 11, color: termLineColors[line.type] || 'rgba(232,244,255,0.6)', lineHeight: 1.6 }}>
                    {line.text}
                  </div>
                ))}
                <div ref={termEndRef} />
              </div>
              <div style={{ padding: '8px 20px 16px', borderTop: '1px solid rgba(0,180,255,0.08)', display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 11, color: '#00B4FF' }}>$</span>
                <input
                  value={termInput}
                  onChange={e => setTermInput(e.target.value)}
                  onKeyDown={handleTermCommand}
                  placeholder="type a command..."
                  style={{ flex: 1, background: 'transparent', border: 'none', color: '#E8F4FF', fontFamily: '"JetBrains Mono", monospace', fontSize: 11, outline: 'none' }}
                />
              </div>
            </div>
          </div>

          {/* Availability badge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 20px', background: 'rgba(0,180,255,0.04)', border: '1px solid rgba(0,180,255,0.15)', borderRadius: 8 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#00B4FF', boxShadow: '0 0 8px rgba(0,180,255,0.8)', flexShrink: 0 }} />
            <div>
              <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 11, fontWeight: 600, color: '#00B4FF', letterSpacing: '0.1em' }}>
                {t('contact.available', 'AVAILABLE FOR WORK')}
              </div>
              <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color: 'rgba(0,180,255,0.5)', marginTop: 2 }}>
                {t('contact.response', 'Usually responds within 24 hours')}
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}