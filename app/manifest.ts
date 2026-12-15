import type { MetadataRoute } from 'next'
import { STORE_NAME } from '@/lib/brand'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: STORE_NAME,
    short_name: STORE_NAME,
    description: 'Miniaturas de carros e canecas personalizadas, feitas à mão.',
    start_url: '/',
    display: 'standalone',
    background_color: '#f4efe6',
    theme_color: '#9a3412',
    lang: 'pt-BR',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  }
}
