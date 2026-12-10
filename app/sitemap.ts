import type { MetadataRoute } from 'next'
import { getSiteUrl } from '@/lib/format'

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl()
  const routes = [
    '',
    '/loja',
    '/produtos',
    '/sobre',
    '/contato',
    '/rastreamento',
    '/login',
    '/cadastro',
    '/politica-privacidade',
    '/termos',
    '/trocas-devolucoes',
  ]

  return routes.map((route) => ({
    url: `${base}${route}`,
    lastModified: new Date(),
    changeFrequency: route === '' || route === '/loja' || route === '/produtos' ? 'daily' : 'monthly',
    priority: route === '' ? 1 : 0.7,
  }))
}
