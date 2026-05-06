import React from 'react';
import type { Metadata } from 'next';
import SkillMapClient from './components/SkillMapClient';

export const metadata: Metadata = {
  title: 'Skill Map',
  description: 'Interactive visualization of technical skills — HTML, CSS, JavaScript, React, Next.js, AI Integration and more.',
};

export default function SkillMapPage() {
  return <SkillMapClient />;
}
