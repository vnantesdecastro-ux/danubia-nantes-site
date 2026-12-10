'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import ProductImage from '@/components/ProductImage'
import toast from 'react-hot-toast'
import { useCartStore } from '@/store/cart-store'
import { formatPrice } from '@/lib/utils'
import CouponField, { type AppliedCoupon } from '@/components/CouponField'

export default function CartPage() {
  const router = useRouter()
  const { items, updateQuantity, removeItem, getTotal, clearCart, getItemCount } = useCartStore()
  const [coupon, setCoupon] = useState<AppliedCoupon | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    setReady(true)
  }, [])

  const handleCheckout = () => {
    if (items.length === 0) {
      toast.error('Carrinho vazio')
      return
    }
    router.push('/checkout')
  }

  if (!ready) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">Carregando...</div>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="text-center max-w-md mx-auto">
          <div className="mb-6">
            <svg
              className="mx-auto h-24 w-24 text-gray-400"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Seu carrinho está vazio</h2>
          <p className="text-gray-600 mb-8">Adicione produtos para começar a comprar!</p>
          <Link
            href="/loja"
            className="btn-primary"
          >
            Ver Produtos
          </Link>
        </div>
      </div>
    )
  }

  const cartSubtotal = getTotal()
  const subtotal = coupon?.serverSubtotal ?? cartSubtotal
  const discount = coupon?.discountAmount || 0
  const total = Math.round((subtotal - discount) * 100) / 100

  return (
    <div className="container mx-auto px-4 py-4 sm:py-8">
      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6 sm:mb-8">Carrinho de Compras</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
        {/* Lista de Produtos */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow divide-y divide-gray-200">
            {items.map((item) => (
              <div key={item.id} className="p-4 sm:p-6 flex flex-col sm:flex-row gap-4 sm:gap-6">
                {/* Imagem */}
                <Link href={`/produtos/${item.slug}`} className="flex-shrink-0 self-center sm:self-start">
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg overflow-hidden bg-gray-100 relative">
                    <ProductImage src={item.image} alt={item.name} className="h-full w-full object-cover" />
                  </div>
                </Link>

                {/* Informações */}
                <div className="flex-1">
                  <Link href={`/produtos/${item.slug}`}>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2 hover:text-amber-600">
                      {item.name}
                    </h3>
                  </Link>
                  <p className="text-xl font-bold text-amber-600 mb-4">
                    {formatPrice(item.price)}
                  </p>

                  {/* Controles */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center border border-gray-300 rounded-lg">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="px-3 py-1 text-gray-600 hover:text-gray-900"
                      >
                        -
                      </button>
                      <span className="px-4 py-1 min-w-[3rem] text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="px-3 py-1 text-gray-600 hover:text-gray-900"
                      >
                        +
                      </button>
                    </div>

                    <div className="text-right">
                      <p className="text-lg font-semibold text-gray-900">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                      <button
                        onClick={() => {
                          removeItem(item.id)
                          toast.success('Item removido do carrinho')
                        }}
                        className="text-sm text-red-600 hover:text-red-700 mt-1"
                      >
                        Remover
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Continuar Comprando */}
          <div className="mt-6">
            <Link
              href="/loja"
              className="text-amber-600 hover:text-amber-700 font-medium"
            >
              ← Continuar comprando
            </Link>
          </div>
        </div>

        {/* Resumo do Pedido */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow p-6 sticky top-4">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Resumo do Pedido</h2>

            <CouponField
              items={items.map((item) => ({ id: item.id, quantity: item.quantity }))}
              onChange={({ coupon: next }) => setCoupon(next)}
            />

            <div className="space-y-4 mb-6">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal ({getItemCount()} {getItemCount() === 1 ? 'item' : 'itens'})</span>
                <span className="font-semibold">{formatPrice(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-700">
                  <span>Desconto</span>
                  <span>- {formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-600">
                <span>Frete</span>
                <span className="text-sm text-gray-500">Calculado no checkout</span>
              </div>
              <div className="border-t pt-4">
                <div className="flex justify-between text-lg font-bold text-gray-900">
                  <span>Total</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>
            </div>

            <button
              onClick={handleCheckout}
              className="w-full rounded-lg bg-amber-600 px-6 py-3 text-white font-semibold text-lg transition-colors hover:bg-amber-700 mb-4"
            >
              Finalizar Compra
            </button>

            <button
              onClick={() => {
                if (confirm('Tem certeza que deseja limpar o carrinho?')) {
                  clearCart()
                  toast.success('Carrinho limpo')
                }
              }}
              className="w-full text-sm text-gray-600 hover:text-gray-900"
            >
              Limpar Carrinho
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}




