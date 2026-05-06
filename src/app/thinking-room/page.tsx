import React from 'react';
import type { Metadata } from 'next';
import ThinkingRoomClient from './components/ThinkingRoomClient';

export const metadata: Metadata = {
  title: 'Thinking Room',
  description: "Fazliddin's developer mind space — interface concepts, architecture ideas, system thinking, and experimental notes.",
};

export default function ThinkingRoomPage() {
  return <ThinkingRoomClient />;
}
