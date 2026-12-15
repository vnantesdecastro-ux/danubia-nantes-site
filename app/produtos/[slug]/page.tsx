import type { Metadata } from 'next'
import ProductDetail from '@/components/ProductDetail'
import { prisma } from '@/lib/prisma'
import { getSiteUrl, parseProductImages } from '@/lib/format'
import { pageMetadata } from '@/lib/seo'
import { STORE_NAME } from '@/lib/brand'

export const dynamic = 'force-dynamic'

type ProductParams = { params: Promise<{ slug: string }> }

async function loadProduct(slug: string) {
  try {
    return await prisma.product.findFirst({
      where: { slug: decodeURIComponent(slug), isActive: true },
    })
  } catch {
    return null
  }
}

function absoluteUrl(pathOrUrl: string) {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl
  const base = getSiteUrl()
  return `${base}${pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`}`
}

export async function generateMetadata({ params }: ProductParams): Promise<Metadata> {
  const { slug } = await params
  const product = await loadProduct(slug)
  if (!product) {
    return pageMetadata({
      title: 'Produto',
      description: `Produto do ${STORE_NAME}.`,
      path: `/produtos/${slug}`,
    })
  }
  const description = product.description.replace(/\s+/g, ' ').trim().slice(0, 160)
  return pageMetadata({
    title: product.name,
    description: description || `Peça personalizada do ${STORE_NAME}.`,
    path: `/produtos/${product.slug}`,
  })
}

export default async function ProductPage({ params }: ProductParams) {
  const { slug } = await params
  const product = await loadProduct(slug)
  const images = product ? parseProductImages(product.images).map(absoluteUrl) : []
  const jsonLd = product
    ? {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        description: product.description,
        brand: { '@type': 'Brand', name: STORE_NAME },
        sku: product.sku || undefined,
        image: images.length > 0 ? images : undefined,
        offers: {
          '@type': 'Offer',
          priceCurrency: 'BRL',
          price: product.price.toFixed(2),
          availability:
            product.quantity > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
          url: `${getSiteUrl()}/produtos/${product.slug}`,
        },
      }
    : null

  return (
    <>
      {jsonLd ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      ) : null}
      <ProductDetail />
    </>
  )
}
