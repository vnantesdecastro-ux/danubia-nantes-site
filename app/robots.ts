import type { MetadataRoute } from 'next'
import { getSiteUrl } from '@/lib/format'

export default function robots(): MetadataRoute.Robots {
  const base = getSiteUrl()
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/api/', '/minha-conta', '/checkout'],
    },
    sitemap: `${base}/sitemap.xml`,
  }
}
