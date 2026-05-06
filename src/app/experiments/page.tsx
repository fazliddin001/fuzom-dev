import React from 'react';
import type { Metadata } from 'next';
import ExperimentsClient from './components/ExperimentsClient';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://fuzom.dev';

export const metadata: Metadata = {
  title: 'Experiments Lab — Fuzom',
  description:
    'A lab of UI experiments, canvas animations, JavaScript prototypes, and creative coding by Fazliddin. Explore interactive demos and visual experiments.',
  openGraph: {
    title: 'Experiments Lab — Fuzom',
    description: 'UI experiments, canvas animations, JavaScript prototypes, and creative coding.',
    url: `${SITE_URL}/experiments`,
    type: 'website',
  },
  alternates: { canonical: `${SITE_URL}/experiments` },
};

export default function ExperimentsPage() {
  return <ExperimentsClient />;
}