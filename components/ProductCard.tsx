import Link from 'next/link'
import { formatPrice } from '@/lib/utils'
import { parseProductImages } from '@/lib/format'
import ProductImage from '@/components/ProductImage'

export type ProductCardData = {
  id: string
  name: string
  slug: string
  price: number
  comparePrice?: number | null
  images: unknown
}

export default function ProductCard({ product }: { product: ProductCardData }) {
  const images = parseProductImages(product.images)
  const hasDiscount = Boolean(
    product.comparePrice && product.comparePrice > product.price
  )
  const off = hasDiscount
    ? Math.round(((product.comparePrice! - product.price) / product.comparePrice!) * 100)
    : 0

  return (
    <Link
      href={`/produtos/${product.slug}`}
      className="group surface-card overflow-hidden block"
      prefetch
    >
      <div className="relative aspect-square bg-[#efe6d8]">
        <ProductImage
          src={images[0]}
          alt={product.name}
          className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        {hasDiscount && (
          <span className="absolute left-3 top-3 rounded-full bg-[#9a3412] px-2.5 py-1 text-xs font-semibold text-white">
            {off}% off
          </span>
        )}
      </div>
      <div className="p-4">
        <h3 className="mb-2 font-display text-lg leading-snug text-stone-900 line-clamp-2">
          {product.name}
        </h3>
        <div className="flex items-baseline gap-2">
          <span className="text-base font-semibold text-[#9a3412]">
            {formatPrice(product.price)}
          </span>
          {hasDiscount && (
            <span className="text-sm text-stone-400 line-through">
              {formatPrice(product.comparePrice!)}
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}
