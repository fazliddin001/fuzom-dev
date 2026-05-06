import React from 'react';
import type { Metadata } from 'next';
import ContactClient from './components/ContactClient';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://fuzom.dev';

export const metadata: Metadata = {
  title: 'Contact — Fuzom',
  description:
    'Get in touch with Fazliddin for collaboration, hiring, feedback, or questions. Open to interesting projects and conversations.',
  openGraph: {
    title: 'Contact Fazliddin',
    description: 'Get in touch for collaboration, hiring, feedback, or questions.',
    url: `${SITE_URL}/contact`,
    type: 'website',
  },
  alternates: { canonical: `${SITE_URL}/contact` },
};

export default function ContactPage() {
  return <ContactClient />;
}