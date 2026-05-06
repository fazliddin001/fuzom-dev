import React from 'react';
import type { Metadata } from 'next';
import ProjectsClient from './components/ProjectsClient';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://fuzom.dev';

export const metadata: Metadata = {
  title: 'Projects — Fuzom',
  description:
    'Real projects built over 2.5 years: web apps, AI integrations, tools, and experiments. Explore the full stack of work by Fazliddin.',
  openGraph: {
    title: 'Projects — Fuzom',
    description: 'Real projects built over 2.5 years: web apps, AI integrations, tools, and experiments.',
    url: `${SITE_URL}/projects`,
    type: 'website',
  },
  alternates: {
    canonical: `${SITE_URL}/projects`,
  },
};

export default function ProjectsPage() {
  return <ProjectsClient />;
}