import type { MetadataRoute } from 'next';
import { profile } from '@/data/profile';

export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: profile.seo.shortTitle,
    short_name: profile.name,
    start_url: '/',
    display: 'browser',
    background_color: '#7fb6bf',
    theme_color: '#7fb6bf',
    icons: [
      { src: '/favicon.svg', type: 'image/svg+xml', sizes: 'any' },
      { src: '/apple-touch-icon.png', type: 'image/png', sizes: '180x180' },
    ],
  };
}
