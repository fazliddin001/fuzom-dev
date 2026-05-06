import React from 'react';
import type { Metadata } from 'next';
import HomepageClient from './components/HomepageClient';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://fuzom.dev';

export const metadata: Metadata = {
  title: 'Home — Fuzom',
  description:
    'Welcome to Fazliddin\'s AI-powered developer platform. Explore 2.5 years of code, experiments, projects, and growth in an interactive experience.',
  openGraph: {
    title: 'Fuzom — AI-Powered Developer Platform',
    description:
      'Interactive developer platform with AI assistant, project explorer, experiments lab, and 2.5-year coding journey.',
    url: `${SITE_URL}/homepage`,
    type: 'website',
  },
  alternates: {
    canonical: `${SITE_URL}/homepage`,
  },
};

export default function HomepagePage() {
  return <HomepageClient />;
}