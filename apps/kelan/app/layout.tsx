import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@kairo/tokens/tokens.css';
import '@kairo/tokens/kelan.css';
import './reset.css';
import { InstrumentationClient } from './_instrumentation-client';
import { UiRoot } from './ui-root';
import { KelanProvider } from '@/components/KelanProvider';
import { readPreferences } from '@/lib/preferences';

export const metadata: Metadata = {
  title: 'Kelan — Kairo Backoffice',
  description: 'Internal platform administration for Kairo.',
  robots: { index: false, follow: false },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-16.png', type: 'image/png', sizes: '16x16' },
      { url: '/favicon-32.png', type: 'image/png', sizes: '32x32' },
      { url: '/favicon-dark-32.png', type: 'image/png', sizes: '32x32', media: '(prefers-color-scheme: dark)' },
    ],
    apple: '/apple-touch-icon.png',
  },
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const preferences = await readPreferences();

  return (
    <html lang={preferences.lang} data-app="kelan">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Inter+Display:wght@400;500;600&family=JetBrains+Mono:wght@500&display=swap"
        />
      </head>
      <body>
        <InstrumentationClient />
        <UiRoot>
          <KelanProvider initial={preferences}>{children}</KelanProvider>
        </UiRoot>
      </body>
    </html>
  );
}
