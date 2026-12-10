const IMAGE_EXT = /\.(jpe?g|png|webp|gif|svg|avif)(\?.*)?$/i

function uniqueUrls(urls: string[]) {
  return [...new Set(urls)]
}

function asImageUrl(value: string): string | null {
  const trimmed = value.trim().replace(/^['"]+|['"]+$/g, '')
  if (!trimmed || trimmed === 'null' || trimmed === 'undefined') return null
  if (trimmed.startsWith('data:image/')) return trimmed
  if (trimmed.startsWith('//')) return `https:${trimmed}`
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  if (trimmed.startsWith('/')) return trimmed
  if (trimmed.startsWith('uploads/')) return `/${trimmed}`
  if (IMAGE_EXT.test(trimmed) && !trimmed.includes(' ') && !trimmed.includes(',')) {
    return `/uploads/${trimmed.replace(/^\.?\//, '')}`
  }
  return null
}

function urlsFromUnknown(value: unknown): string[] {
  if (value == null) return []

  if (Array.isArray(value)) {
    return value.flatMap((item) => urlsFromUnknown(item))
  }

  if (typeof value === 'object') {
    const record = value as Record<string, unknown>
    const candidate = record.url ?? record.src ?? record.path ?? record.image ?? record.href
    return candidate == null ? [] : urlsFromUnknown(candidate)
  }

  if (typeof value !== 'string') return []

  const trimmed = value.trim()
  if (!trimmed) return []

  if (trimmed.startsWith('[') || trimmed.startsWith('{') || (trimmed.startsWith('"') && trimmed.endsWith('"'))) {
    try {
      const parsed = JSON.parse(trimmed) as unknown
      if (parsed !== trimmed) return urlsFromUnknown(parsed)
    } catch {
      // segue como texto solto (URL, caminho ou lista separada por vírgula)
    }
  }

  if (trimmed.includes(',')) {
    const parts = trimmed.split(',').map((part) => part.trim()).filter(Boolean)
    const parsed = parts.map((part) => asImageUrl(part)).filter((part): part is string => Boolean(part))
    if (parts.length > 1 && parsed.length === parts.length) return parsed
  }

  const url = asImageUrl(trimmed)
  return url ? [url] : []
}

export function parseProductImages(images: unknown): string[] {
  return uniqueUrls(urlsFromUnknown(images))
}

export function stringifyProductImages(images: unknown): string {
  return JSON.stringify(parseProductImages(images))
}

export function formatProduct<T extends { images: unknown; isActive?: unknown; featured?: unknown; trackQuantity?: unknown }>(
  product: T
) {
  return {
    ...product,
    images: parseProductImages(product.images),
    isActive: Boolean(product.isActive),
    featured: Boolean(product.featured),
    trackQuantity: product.trackQuantity !== false && product.trackQuantity !== 0,
  }
}

export function mapMercadoPagoStatus(status?: string | null): {
  paymentStatus: string
  orderStatus: 'PENDING' | 'CONFIRMED' | 'CANCELLED'
} {
  switch (status) {
    case 'approved':
      return { paymentStatus: 'paid', orderStatus: 'CONFIRMED' }
    case 'rejected':
      return { paymentStatus: 'failed', orderStatus: 'PENDING' }
    case 'refunded':
      return { paymentStatus: 'refunded', orderStatus: 'CANCELLED' }
    case 'cancelled':
      return { paymentStatus: 'cancelled', orderStatus: 'CANCELLED' }
    default:
      return { paymentStatus: 'pending', orderStatus: 'PENDING' }
  }
}

export function isPaidOrder(order: { paymentStatus?: string | null; status?: string | null }) {
  return order.paymentStatus === 'paid' || order.status === 'PAID' || order.status === 'CONFIRMED'
}

export function getSiteUrl() {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXTAUTH_URL ||
    'http://localhost:3000'
  ).replace(/\/$/, '')
}
