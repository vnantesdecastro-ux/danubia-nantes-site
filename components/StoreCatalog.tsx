'use client'

import { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import ProductCard from '@/components/ProductCard'

interface Product {
  id: string
  name: string
  slug: string
  price: number
  comparePrice: number | null
  images: string | string[]
  description: string
}

function StoreCatalogContent() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const searchParams = useSearchParams()
  const categoria = searchParams.get('categoria') || searchParams.get('category')

  useEffect(() => {
    const load = async () => {
      try {
        const query = categoria ? `?category=${encodeURIComponent(categoria)}` : ''
        const response = await fetch(`/api/products${query}`)
        const data = await response.json()
        setProducts(Array.isArray(data) ? data : [])
      } catch (error) {
        console.error('Error fetching products:', error)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [categoria])

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase())
  )

  const title = categoria === 'canecas' ? 'Canecas' : categoria === 'miniaturas' ? 'Miniaturas' : 'A loja'

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="text-center text-stone-500">Carregando produtos...</div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="mb-8 max-w-2xl">
        <p className="text-xs uppercase tracking-[0.22em] text-[#9a3412]">Catálogo</p>
        <h1 className="mt-2 font-display text-4xl text-stone-900">{title}</h1>
        <p className="mt-3 text-stone-600">Peças personalizadas, com foto, preço e envio calculado no checkout.</p>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {[
          { href: '/loja', label: 'Tudo', active: !categoria },
          { href: '/loja?categoria=miniaturas', label: 'Miniaturas', active: categoria === 'miniaturas' },
          { href: '/loja?categoria=canecas', label: 'Canecas', active: categoria === 'canecas' },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`rounded-full px-4 py-2 text-sm ${
              item.active ? 'bg-[#9a3412] text-white' : 'border border-[#e4d9c8] bg-[#fffcf7] text-stone-700'
            }`}
          >
            {item.label}
          </Link>
        ))}
      </div>

      <div className="mb-8">
        <label htmlFor="catalog-search" className="sr-only">
          Buscar na loja
        </label>
        <input
          id="catalog-search"
          type="search"
          placeholder="Buscar na loja"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="field max-w-md"
        />
      </div>

      {filteredProducts.length === 0 ? (
        <div className="surface-card px-6 py-16 text-center">
          <p className="font-display text-2xl text-stone-900">
            {search ? 'Nenhum produto encontrado' : 'O catálogo está vazio'}
          </p>
          <p className="mt-2 text-stone-600">
            {search
              ? 'Tente outro nome ou veja todas as peças.'
              : 'As peças aparecem aqui assim que forem publicadas.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  )
}

export default function StoreCatalog() {
  return (
    <Suspense fallback={<div className="container mx-auto px-4 py-16 text-center text-stone-500">Carregando produtos...</div>}>
      <StoreCatalogContent />
    </Suspense>
  )
}
