'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import ProductCard, { type ProductCardData } from '@/components/ProductCard'

export default function FeaturedProducts() {
  const [products, setProducts] = useState<ProductCardData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/products')
      .then((response) => response.json())
      .then((data) => setProducts(Array.isArray(data) ? data.slice(0, 8) : []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="surface-card aspect-[3/4] animate-pulse bg-[#efe6d8]" />
        ))}
      </div>
    )
  }

  if (products.length === 0) {
    return (
      <div className="surface-card px-6 py-12 text-center">
        <p className="text-stone-600">Os produtos aparecem aqui assim que o catálogo estiver disponível.</p>
        <Link href="/produtos" className="btn-primary mt-6">
          Ir para a loja
        </Link>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
}
