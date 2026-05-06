import React from 'react';
import type { Metadata } from 'next';
import AboutClient from './components/AboutClient';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://fuzom.dev';

export const metadata: Metadata = {
  title: 'About — Fuzom',
  description:
    'Meet Fazliddin — a self-taught full-stack developer passionate about AI, interactive UIs, and building developer tools. Learn about his story, mindset, and direction.',
  openGraph: {
    title: 'About Fazliddin — Developer & Builder',
    description: 'Self-taught full-stack developer passionate about AI, interactive UIs, and developer tools.',
    url: `${SITE_URL}/about`,
    type: 'profile',
  },
  alternates: { canonical: `${SITE_URL}/about` },
};

export default function AboutPage() {
  return <AboutClient />;
}