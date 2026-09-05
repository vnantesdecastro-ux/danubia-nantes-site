export function parseProductImages(images: unknown): string[] {
  if (Array.isArray(images)) {
    return images.filter((item): item is string => typeof item === 'string' && item.length > 0)
  }

  if (typeof images === 'string' && images.trim()) {
    try {
      return parseProductImages(JSON.parse(images))
    } catch {
      if (images.startsWith('/') || images.startsWith('http')) {
        return [images]
      }
    }
  }

  return []
}

export function stringifyProductImages(images: unknown): string {
  if (typeof images === 'string') {
    try {
      const parsed = JSON.parse(images)
      return JSON.stringify(Array.isArray(parsed) ? parsed : parseProductImages(images))
    } catch {
      return JSON.stringify(parseProductImages(images))
    }
  }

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
