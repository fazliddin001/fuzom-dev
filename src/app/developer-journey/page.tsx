import React from 'react';
import type { Metadata } from 'next';
import JourneyClient from './components/JourneyClient';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://fuzom.dev';

export const metadata: Metadata = {
  title: 'Developer Journey — Fuzom',
  description:
    'Follow Fazliddin\'s 2.5-year developer journey — from first HTML page to AI-powered platforms. Interactive timeline of milestones, turning points, and lessons.',
  openGraph: {
    title: 'Developer Journey — Fuzom',
    description: '2.5-year developer journey with milestones, turning points, and lessons learned.',
    url: `${SITE_URL}/developer-journey`,
    type: 'website',
  },
  alternates: { canonical: `${SITE_URL}/developer-journey` },
};

export default function DeveloperJourneyPage() {
  return <JourneyClient />;
}