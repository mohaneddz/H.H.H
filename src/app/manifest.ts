import type { MetadataRoute } from 'next';
import { siteConfig } from '@/config/site';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteConfig.name,
    short_name: 'H.H.H',
    description: siteConfig.description,
    start_url: '/',
    display: 'standalone',
    background_color: '#f2f0ea',
    theme_color: '#2d6a67',
    icons: [
      { src: '/icon.png', sizes: '512x512', type: 'image/png' },
      { src: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
    ],
    shortcuts: [
      { name: 'Check-in', url: '/check-in' },
      { name: 'Safety plan', url: '/safety-plan' },
    ],
  };
}
