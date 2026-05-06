'use client';
import { Toaster } from 'react-hot-toast';

export default function ToasterProvider() {
  return (
    <Toaster
      position="bottom-right"
      toastOptions={{
        style: {
          background: '#0D0D0D',
          color: '#E8F4FF',
          border: '1px solid rgba(0,180,255,0.2)',
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: '12px',
        },
      }}
    />
  );
}
