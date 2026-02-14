'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { formatPrice } from '@/lib/utils'
import { getAuthToken, getUser } from '@/lib/auth-client'

interface Order {
  id: string
  orderNumber: string
  status: string
  paymentStatus: string
  paymentMethod: string
  subtotal: number
  shipping: number
  total: number
  trackingCode: string | null
  createdAt: string
  items: Array<{
    id: string
    name: string
    quantity: number
    price: number
    images: string[]
    slug: string
  }>
  address: {
    street: string
    number: string
    complement: string | null
    neighborhood: string
    city: string
    state: string
    zipCode: string
  }
}

interface CorreiosTracking {
  success: boolean
  code: string
  events: Array<{
    date: string
    time: string
    location: string
    status: string
    description: string
    fullDate: string | null
  }>
  status: string
  type: string
  lastUpdate: string | null
}

export default function OrderDetailPage() {
  const router = useRouter()
  const params = useParams()
  const orderId = params.id as string
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [correiosTracking, setCorreiosTracking] = useState<CorreiosTracking | null>(null)
  const [loadingTracking, setLoadingTracking] = useState(false)

  useEffect(() => {
    const user = getUser()
    if (!user) {
      router.push('/login')
      return
    }

    fetchOrder()
  }, [orderId, router])

  const fetchOrder = async () => {
    try {
      const token = getAuthToken()
      if (!token) {
        router.push('/login')
        return
      }

      const response = await fetch(`/api/orders/my-orders/${orderId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        throw new Error('Erro ao buscar pedido')
      }

      const data = await response.json()
      setOrder(data)
      
      // Buscar rastreamento dos Correios se tiver código
      if (data.trackingCode) {
        fetchCorreiosTracking(data.trackingCode)
      }
    } catch (error) {
      console.error('Error fetching order:', error)
      router.push('/minha-conta/pedidos')
    } finally {
      setLoading(false)
    }
  }

  const fetchCorreiosTracking = async (trackingCode: string) => {
    setLoadingTracking(true)
    try {
      const response = await fetch(`/api/tracking/correios?code=${encodeURIComponent(trackingCode)}`)
      const result = await response.json()

      if (response.ok && result.success) {
        setCorreiosTracking(result)
      } else {
        setCorreiosTracking(null)
      }
    } catch (err) {
      setCorreiosTracking(null)
    } finally {
      setLoadingTracking(false)
    }
  }

  const getStatusLabel = (status: string) => {
    const statusMap: Record<string, { label: string; color: string }> = {
      PENDING: { label: 'Pendente', color: 'bg-yellow-100 text-yellow-800' },
      PAID: { label: 'Pago', color: 'bg-blue-100 text-blue-800' },
      PROCESSING: { label: 'Processando', color: 'bg-purple-100 text-purple-800' },
      SHIPPED: { label: 'Enviado', color: 'bg-green-100 text-green-800' },
      DELIVERED: { label: 'Entregue', color: 'bg-green-100 text-green-800' },
      CANCELLED: { label: 'Cancelado', color: 'bg-red-100 text-red-800' },
    }
    return statusMap[status] || { label: status, color: 'bg-gray-100 text-gray-800' }
  }

  const getPaymentStatusLabel = (status: string) => {
    const statusMap: Record<string, { label: string; color: string }> = {
      pending: { label: 'Aguardando Pagamento', color: 'bg-yellow-100 text-yellow-800' },
      paid: { label: 'Pago', color: 'bg-green-100 text-green-800' },
      failed: { label: 'Falhou', color: 'bg-red-100 text-red-800' },
      refunded: { label: 'Reembolsado', color: 'bg-gray-100 text-gray-800' },
    }
    return statusMap[status] || { label: status, color: 'bg-gray-100 text-gray-800' }
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">Carregando pedido...</div>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Pedido não encontrado</p>
          <Link href="/minha-conta/pedidos" className="text-amber-600 hover:text-amber-700">
            Voltar para Meus Pedidos
          </Link>
        </div>
      </div>
    )
  }

  const statusInfo = getStatusLabel(order.status)
  const paymentInfo = getPaymentStatusLabel(order.paymentStatus)

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <Link
          href="/minha-conta/pedidos"
          className="text-amber-600 hover:text-amber-700 font-medium mb-4 inline-block"
        >
          ← Voltar para Meus Pedidos
        </Link>
        <h1 className="text-3xl font-bold text-gray-900">Pedido #{order.orderNumber}</h1>
        <p className="text-gray-600 mt-2">
          Realizado em {new Date(order.createdAt).toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Informações do Pedido */}
        <div className="lg:col-span-2 space-y-6">
          {/* Status */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Status do Pedido</h2>
            <div className="flex flex-wrap gap-3">
              <span className={`px-4 py-2 rounded-lg font-semibold ${statusInfo.color}`}>
                {statusInfo.label}
              </span>
              <span className={`px-4 py-2 rounded-lg font-semibold ${paymentInfo.color}`}>
                {paymentInfo.label}
              </span>
            </div>
          </div>

          {/* Dados do Pagamento */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">💳 Dados do Pagamento</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-gray-600">Forma de Pagamento:</span>
                <span className="font-semibold text-gray-900">
                  {order.paymentMethod === 'pix' ? 'PIX' : 
                   order.paymentMethod === 'credit_card' ? 'Cartão de Crédito' :
                   order.paymentMethod === 'debit_card' ? 'Cartão de Débito' :
                   order.paymentMethod.toUpperCase()}
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-gray-600">Status do Pagamento:</span>
                <span className={`px-3 py-1 rounded-lg font-semibold ${paymentInfo.color}`}>
                  {paymentInfo.label}
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-gray-600">Valor Total:</span>
                <span className="font-bold text-amber-600 text-lg">{formatPrice(order.total)}</span>
              </div>
              {order.paymentStatus === 'pending' && (
                <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-yellow-800 font-semibold mb-2">⚠️ Pagamento Pendente</p>
                  <p className="text-sm text-yellow-700 mb-3">
                    {order.paymentMethod === 'pix' 
                      ? 'Complete o pagamento via PIX para confirmar seu pedido.'
                      : 'Complete o pagamento para confirmar seu pedido.'}
                  </p>
                  {order.paymentMethod === 'pix' ? (
                    <Link
                      href={`/checkout/pix?orderId=${order.id}`}
                      className="inline-block px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors font-semibold text-sm"
                    >
                      Ver QR Code PIX
                    </Link>
                  ) : (
                    <button
                      onClick={async () => {
                        try {
                          const response = await fetch('/api/payment/mercadopago', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ orderId: order.id, paymentMethod: order.paymentMethod }),
                          })
                          if (response.ok) {
                            const data = await response.json()
                            if (data.init_point) {
                              window.location.href = data.init_point
                            }
                          }
                        } catch (error) {
                          console.error('Erro ao criar pagamento:', error)
                        }
                      }}
                      className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors font-semibold text-sm"
                    >
                      Finalizar Pagamento
                    </button>
                  )}
                </div>
              )}
              {order.paymentStatus === 'paid' && (
                <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-green-800 font-semibold mb-2">✅ Pagamento Confirmado</p>
                  <p className="text-sm text-green-700">
                    Seu pagamento foi confirmado com sucesso. O pedido será processado em breve.
                  </p>
                </div>
              )}
              {order.paymentStatus === 'failed' && (
                <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-800 font-semibold mb-2">❌ Pagamento Falhou</p>
                  <p className="text-sm text-red-700">
                    O pagamento não foi processado. Entre em contato para tentar novamente.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Código de Rastreamento e Localização */}
          {order.trackingCode && (
            <div className="space-y-6">
              <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-6">
                <h2 className="text-xl font-bold text-blue-900 mb-4">📦 Código de Rastreamento</h2>
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div>
                    <p className="text-lg font-bold text-blue-600">{order.trackingCode}</p>
                    <p className="text-sm text-blue-700">Acompanhe seu pedido nos Correios</p>
                  </div>
                  <a
                    href={`https://www.correios.com.br/precisa-de-ajuda/rastrear-objetos?tracking=${order.trackingCode}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
                  >
                    Rastrear nos Correios
                  </a>
                </div>
              </div>

              {/* Rastreamento em Tempo Real */}
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-900">📍 Localização Atual do Pedido</h2>
                  {loadingTracking && (
                    <div className="flex items-center gap-2 text-blue-600">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                      <span className="text-sm">Buscando atualizações...</span>
                    </div>
                  )}
                  {!loadingTracking && order.trackingCode && (
                    <button
                      onClick={() => fetchCorreiosTracking(order.trackingCode!)}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-semibold"
                    >
                      Atualizar
                    </button>
                  )}
                </div>

                {correiosTracking && correiosTracking.events && correiosTracking.events.length > 0 ? (
                  <div className="space-y-4">
                    {/* Status Atual */}
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                      <p className="text-sm text-green-800 mb-1">Status Atual</p>
                      <p className="text-lg font-semibold text-green-900">{correiosTracking.status || 'Em trânsito'}</p>
                      {correiosTracking.type && (
                        <p className="text-sm text-green-700 mt-1">Tipo: {correiosTracking.type}</p>
                      )}
                    </div>

                    {/* Timeline de Eventos */}
                    <div className="relative">
                      <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-blue-200"></div>
                      <div className="space-y-6">
                        {correiosTracking.events.map((event, index) => (
                          <div key={index} className="relative flex gap-4">
                            <div className="relative z-10 flex-shrink-0">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                index === 0 ? 'bg-blue-600' : 'bg-gray-300'
                              }`}>
                                {index === 0 && (
                                  <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                  </svg>
                                )}
                              </div>
                            </div>
                            <div className="flex-1 bg-gray-50 rounded-lg p-4">
                              <div className="flex items-start justify-between mb-2">
                                <div>
                                  <p className="font-semibold text-gray-900">{event.status || event.description}</p>
                                  {event.description && event.status !== event.description && (
                                    <p className="text-sm text-gray-600 mt-1">{event.description}</p>
                                  )}
                                </div>
                                <div className="text-right text-sm text-gray-500">
                                  {event.date && <p>{event.date}</p>}
                                  {event.time && <p>{event.time}</p>}
                                </div>
                              </div>
                              {event.location && (
                                <p className="text-sm text-gray-600">
                                  📍 {event.location}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {correiosTracking.lastUpdate && (
                      <p className="text-xs text-gray-500 text-center mt-4">
                        Última atualização: {new Date(correiosTracking.lastUpdate).toLocaleString('pt-BR')}
                      </p>
                    )}
                  </div>
                ) : loadingTracking ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Buscando informações dos Correios...</p>
                  </div>
                ) : (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <p className="text-yellow-800">
                      ⚠️ As informações de rastreamento ainda não estão disponíveis. 
                      Isso pode levar algumas horas após o envio do pedido.
                    </p>
                    <p className="text-sm text-yellow-700 mt-2">
                      Você pode rastrear diretamente no site dos Correios usando o código acima.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Itens do Pedido */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Itens do Pedido</h2>
            <div className="space-y-4">
              {order.items.map((item) => (
                <div key={item.id} className="flex gap-4 pb-4 border-b last:border-0">
                  <Link href={`/produtos/${item.slug}`} className="flex-shrink-0">
                    <div className="w-20 h-20 rounded-lg overflow-hidden bg-gray-100 relative">
                      {item.images && item.images[0] ? (
                        <Image
                          src={item.images[0]}
                          alt={item.name}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-gray-400 text-xs">
                          Sem imagem
                        </div>
                      )}
                    </div>
                  </Link>
                  <div className="flex-1">
                    <Link href={`/produtos/${item.slug}`}>
                      <h3 className="font-semibold text-gray-900 hover:text-amber-600">
                        {item.name}
                      </h3>
                    </Link>
                    <p className="text-sm text-gray-600">Quantidade: {item.quantity}</p>
                    <p className="text-lg font-bold text-amber-600 mt-1">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Endereço de Entrega */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Endereço de Entrega</h2>
            <div className="text-gray-700">
              <p className="font-semibold">{order.address.street}, {order.address.number}</p>
              {order.address.complement && (
                <p>{order.address.complement}</p>
              )}
              <p>{order.address.neighborhood}</p>
              <p>{order.address.city} - {order.address.state}</p>
              <p>CEP: {order.address.zipCode}</p>
            </div>
          </div>
        </div>

        {/* Resumo */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow p-6 sticky top-4">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Resumo do Pedido</h2>

            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Frete</span>
                <span>{formatPrice(order.shipping)}</span>
              </div>
              <div className="border-t pt-3">
                <div className="flex justify-between text-lg font-bold text-gray-900">
                  <span>Total</span>
                  <span className="text-amber-600">{formatPrice(order.total)}</span>
                </div>
              </div>
            </div>

            <Link
              href="/produtos"
              className="block w-full text-center px-6 py-3 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors font-semibold"
            >
              Continuar Comprando
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

