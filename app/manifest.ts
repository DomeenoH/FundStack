import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: '温暖投喂小站',
    short_name: '投喂小站',
    description: '用贴心的投喂支持创作，快速、安全又安心。',
    start_url: '/',
    display: 'standalone',
    background_color: '#fafaf9',
    theme_color: '#18181b',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
      {
        src: '/apple-icon.png',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
  };
}
