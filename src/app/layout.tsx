import React from 'react';
import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import '../styles/tailwind.css';
import { AuthProvider } from '@/contexts/AuthContext';
import { LanguageProvider } from '@/contexts/LanguageContext';
import ToasterProvider from '@/components/ToasterProvider';
import GlobalUX from '@/components/GlobalUX';
import ErrorBoundary from '@/components/ErrorBoundary';
import SystemStatusBanner from '@/components/SystemStatusBanner';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://fuzom.dev';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#00B4FF',
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Fuzom — AI-Powered Developer Platform',
    template: '%s | Fuzom',
  },
  description:
    'Fazliddin\'s interactive developer platform — 2.5 years of code, experiments, AI integrations, and growth. Explore projects, journey, experiments lab, and more.',
  keywords: [
    'Fazliddin', 'developer portfolio', 'Next.js', 'TypeScript', 'Supabase',
    'AI developer', 'web developer', 'React', 'full-stack', 'experiments lab',
    'developer journey', 'interactive portfolio',
  ],
  authors: [{ name: 'Fazliddin', url: SITE_URL }],
  creator: 'Fazliddin',
  publisher: 'Fazliddin',
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE_URL,
    siteName: 'Fuzom',
    title: 'Fuzom — AI-Powered Developer Platform',
    description:
      'Interactive developer platform with AI assistant, project explorer, experiments lab, and 2.5-year coding journey.',
    images: [
      {
        url: `${SITE_URL}/assets/images/app_logo.png`,
        width: 1200,
        height: 630,
        alt: 'Fuzom — AI-Powered Developer Platform',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Fuzom — AI-Powered Developer Platform',
    description:
      'Interactive developer platform with AI assistant, project explorer, and experiments lab.',
    images: [`${SITE_URL}/assets/images/app_logo.png`],
    creator: '@fuzom',
  },
  alternates: {
    canonical: SITE_URL,
  },
  icons: {
    icon: [{ url: '/favicon.ico', type: 'image/x-icon' }],
    apple: [{ url: '/favicon.ico' }],
  },
  manifest: '/manifest.json',
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || '',
  },
};

const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Fazliddin',
  url: SITE_URL,
  description:
    'Full-stack developer specializing in Next.js, TypeScript, Supabase, and AI integrations.',
  sameAs: [],
  knowsAbout: [
    'JavaScript', 'TypeScript', 'React', 'Next.js', 'Supabase',
    'AI Integration', 'Web Development', 'UI/UX Design',
  ],
  mainEntityOfPage: {
    '@type': 'WebPage',
    '@id': SITE_URL,
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
</head>
      <body suppressHydrationWarning>
        <ErrorBoundary>
          <AuthProvider>
            <LanguageProvider>
              <SystemStatusBanner />
              {children}
              <ToasterProvider />
              <GlobalUX />
            </LanguageProvider>
          </AuthProvider>
        </ErrorBoundary>

        {/* Google Analytics */}
        {process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID &&
          process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID !== 'your-google-analytics-id-here' && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}`}
              strategy="afterInteractive"
            />
            <Script id="google-analytics" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}', {
                  page_path: window.location.pathname,
                  send_page_view: true
                });
              `}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}