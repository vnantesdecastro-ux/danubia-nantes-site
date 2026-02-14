'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { formatPrice } from '@/lib/utils'
import { useCartStore } from '@/store/cart-store'

interface Product {
  id: string
  name: string
  slug: string
  description: string
  price: number
  comparePrice: number | null
  images: string | string[]
  quantity: number
  sku: string | null
  weight: number | null
  length: number | null
  width: number | null
  height: number | null
}

export default function ProductDetailPage() {
  const params = useParams()
  const router = useRouter()
  const slug = params?.slug as string
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [selectedImage, setSelectedImage] = useState(0)
  
  const addItem = useCartStore((state) => state.addItem)

  useEffect(() => {
    if (slug) {
      fetchProduct()
    }
  }, [slug])

  const fetchProduct = async () => {
    if (!slug) {
      setLoading(false)
      return
    }
    
    try {
      // Encode o slug para URL (caso tenha espaços ou caracteres especiais)
      const encodedSlug = encodeURIComponent(slug)
      const response = await fetch(`/api/products/${encodedSlug}`)
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        console.error('Product not found:', slug, errorData)
        toast.error('Produto não encontrado')
        setLoading(false)
        return
      }
      
      const data = await response.json()
      
      // Verificar se retornou erro
      if (data.error) {
        console.error('API Error:', data.error)
        toast.error(data.error || 'Produto não encontrado')
        setLoading(false)
        return
      }
      
      // Garantir que images seja um array
      if (!Array.isArray(data.images)) {
        if (typeof data.images === 'string' && data.images.trim() !== '') {
          try {
            data.images = JSON.parse(data.images)
          } catch (e) {
            data.images = []
          }
        } else {
          data.images = []
        }
      }
      
      setProduct(data)
    } catch (error: any) {
      console.error('Error fetching product:', error)
      toast.error('Erro ao carregar produto: ' + (error.message || 'Erro desconhecido'))
    } finally {
      setLoading(false)
    }
  }

  const handleAddToCart = () => {
    if (!product) return

    let images: string[] = []
    if (typeof product.images === 'string') {
      try {
        images = JSON.parse(product.images)
      } catch (e) {
        images = []
      }
    } else if (Array.isArray(product.images)) {
      images = product.images
    }
    
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image: images[0] || '/placeholder.jpg',
      quantity,
      slug: product.slug,
    })

    toast.success(`${product.name} adicionado ao carrinho!`)
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">Carregando produto...</div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Produto não encontrado</p>
          <Link href="/produtos" className="text-amber-600 hover:text-amber-700">
            Voltar para produtos
          </Link>
        </div>
      </div>
    )
  }

  let images: string[] = []
  if (typeof product.images === 'string') {
    try {
      images = JSON.parse(product.images)
    } catch (e) {
      images = []
    }
  } else if (Array.isArray(product.images)) {
    images = product.images
  }
  
  const hasDiscount = product.comparePrice && product.comparePrice > product.price

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav className="mb-8 text-sm">
        <Link href="/" className="text-gray-600 hover:text-amber-600">
          Início
        </Link>
        <span className="mx-2 text-gray-400">/</span>
        <Link href="/produtos" className="text-gray-600 hover:text-amber-600">
          Produtos
        </Link>
        <span className="mx-2 text-gray-400">/</span>
        <span className="text-gray-900">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 lg:gap-12">
        {/* Galeria de Imagens */}
        <div>
          <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden mb-4 relative">
            {images[selectedImage] ? (
              <img
                src={images[selectedImage]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-gray-400">
                Sem imagem
              </div>
            )}
            {hasDiscount && (
              <span className="absolute top-4 right-4 rounded-full bg-red-500 px-3 py-1 text-sm font-semibold text-white">
                {Math.round(((product.comparePrice! - product.price) / product.comparePrice!) * 100)}% OFF
              </span>
            )}
          </div>

          {/* Miniaturas */}
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {images.map((img: string, index: number) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 ${
                    selectedImage === index ? 'border-amber-600' : 'border-gray-200'
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Informações do Produto */}
        <div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-4">{product.name}</h1>

          {product.sku && (
            <p className="text-sm text-gray-600 mb-4">SKU: {product.sku}</p>
          )}

          <div className="flex items-center gap-4 mb-6 flex-wrap">
            <span className="text-3xl sm:text-4xl font-bold text-amber-600">
              {formatPrice(product.price)}
            </span>
            {product.comparePrice && (
              <span className="text-xl sm:text-2xl text-gray-500 line-through">
                {formatPrice(product.comparePrice)}
              </span>
            )}
          </div>

          <div className="mb-6">
            <p className="text-gray-900 whitespace-pre-line">{product.description}</p>
          </div>

          {/* Estoque */}
          <div className="mb-6">
            {product.quantity > 0 ? (
              <p className="text-green-600 font-medium">
                ✓ Em estoque ({product.quantity} unidades)
              </p>
            ) : (
              <p className="text-red-600 font-medium">✗ Fora de estoque</p>
            )}
          </div>

          {/* Quantidade e Adicionar ao Carrinho */}
          {product.quantity > 0 && (
            <div className="space-y-4 mb-8">
              <div className="flex items-center gap-4">
                <label className="text-sm font-medium text-gray-700">Quantidade:</label>
                <div className="flex items-center border border-gray-300 rounded-lg">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-4 py-2 text-gray-600 hover:text-gray-900"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min="1"
                    max={product.quantity}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Math.min(product.quantity, parseInt(e.target.value) || 1)))}
                    className="w-16 text-center border-0 focus:outline-none"
                  />
                  <button
                    onClick={() => setQuantity(Math.min(product.quantity, quantity + 1))}
                    className="px-4 py-2 text-gray-600 hover:text-gray-900"
                  >
                    +
                  </button>
                </div>
              </div>

              <button
                onClick={handleAddToCart}
                className="w-full rounded-lg bg-amber-600 px-8 py-4 text-white font-semibold text-lg transition-colors hover:bg-amber-700"
              >
                Adicionar ao Carrinho
              </button>
            </div>
          )}

          {/* Informações Adicionais */}
          {(product.weight || product.length) && (
            <div className="border-t pt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Informações de Entrega
              </h3>
              <dl className="space-y-2 text-sm">
                {product.weight && (
                  <div className="flex justify-between">
                    <dt className="text-gray-600">Peso:</dt>
                    <dd className="text-gray-900">{product.weight} kg</dd>
                  </div>
                )}
                {product.length && product.width && product.height && (
                  <div className="flex justify-between">
                    <dt className="text-gray-600">Dimensões:</dt>
                    <dd className="text-gray-900">
                      {product.length} × {product.width} × {product.height} cm
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

