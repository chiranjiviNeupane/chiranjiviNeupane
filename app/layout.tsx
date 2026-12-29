import type { Metadata, Viewport } from 'next';
import { Host_Grotesk } from 'next/font/google';
import { SITE_URL, profile } from '@/data/profile';
import './globals.css';

const host = Host_Grotesk({ subsets: ['latin'], variable: '--font-host', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: profile.seo.title,
  description: profile.seo.description,
  alternates: { canonical: '/' },
  robots: { index: true, follow: true },
  authors: [{ name: profile.name, url: SITE_URL }],
  icons: {
    icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
  },
  openGraph: {
    type: 'profile',
    siteName: profile.name,
    title: profile.seo.shortTitle,
    description: profile.seo.socialDescription,
    url: '/',
    locale: 'en_AU',
    firstName: profile.firstName,
    lastName: profile.lastName,
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: `${profile.name} — ${profile.title}` }],
  },
  twitter: {
    card: 'summary_large_image',
    title: profile.seo.shortTitle,
    description: profile.seo.socialDescription,
    images: ['/og-image.png'],
  },
};

export const viewport: Viewport = {
  themeColor: '#7fb6bf',
  colorScheme: 'dark',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-AU" className={host.variable}>
      <body>{children}</body>
    </html>
  );
}
