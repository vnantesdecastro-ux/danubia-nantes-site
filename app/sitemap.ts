import type { MetadataRoute } from 'next'
import { getSiteUrl } from '@/lib/format'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl()
  const routes = [
    '',
    '/loja',
    '/produtos',
    '/sobre',
    '/contato',
    '/rastreamento',
    '/politica-privacidade',
    '/termos',
    '/trocas-devolucoes',
  ]

  const pages: MetadataRoute.Sitemap = routes.map((route) => ({
    url: `${base}${route || '/'}`,
    lastModified: new Date(),
    changeFrequency: route === '' || route === '/loja' || route === '/produtos' ? 'daily' : 'monthly',
    priority: route === '' ? 1 : route === '/loja' ? 0.9 : 0.6,
  }))

  try {
    const products = await prisma.product.findMany({
      where: { isActive: true },
      select: { slug: true, updatedAt: true },
    })
    for (const product of products) {
      pages.push({
        url: `${base}/produtos/${product.slug}`,
        lastModified: product.updatedAt,
        changeFrequency: 'weekly',
        priority: 0.8,
      })
    }
  } catch {
    // O sitemap estático continua válido se o banco não estiver acessível no build.
  }

  return pages
}
