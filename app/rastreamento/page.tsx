'use client'

import { useState } from 'react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import ProductImage from '@/components/ProductImage'

interface TrackingData {
  order: {
    orderNumber: string
    status: string
    paymentStatus: string
    total: number
    paymentMethod: string
    trackingCode: string
    createdAt: string
  }
  customer: {
    name: string
    email: string
    phone: string
  }
  address: {
    street: string
    number: string
    complement?: string
    neighborhood: string
    city: string
    state: string
    zipCode: string
  }
  items: Array<{
    name: string
    quantity: number
    price: number
    subtotal: number
    slug: string
    images: string[]
  }>
}

const statusLabels: Record<string, { label: string; color: string }> = {
  PENDING: { label: 'Pendente', color: 'bg-yellow-100 text-yellow-800' },
  PAID: { label: 'Pago', color: 'bg-green-100 text-green-800' },
  PROCESSING: { label: 'Processando', color: 'bg-blue-100 text-blue-800' },
  SHIPPED: { label: 'Enviado', color: 'bg-purple-100 text-purple-800' },
  DELIVERED: { label: 'Entregue', color: 'bg-green-100 text-green-800' },
  CANCELLED: { label: 'Cancelado', color: 'bg-red-100 text-red-800' },
}

const paymentStatusLabels: Record<string, { label: string; color: string }> = {
  pending: { label: 'Pendente', color: 'bg-yellow-100 text-yellow-800' },
  paid: { label: 'Pago', color: 'bg-green-100 text-green-800' },
  failed: { label: 'Falhou', color: 'bg-red-100 text-red-800' },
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
  }>
  status: string
  type: string
  lastUpdate: string | null
}

export default function RastreamentoPage() {
  const [trackingCode, setTrackingCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<TrackingData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [correiosTracking, setCorreiosTracking] = useState<CorreiosTracking | null>(null)
  const [loadingCorreios, setLoadingCorreios] = useState(false)

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!trackingCode.trim()) {
      toast.error('Digite o código de rastreamento')
      return
    }

    setLoading(true)
    setError(null)
    setData(null)

    try {
      const response = await fetch(`/api/tracking?code=${encodeURIComponent(trackingCode.trim())}`)
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Erro ao buscar rastreamento')
      }

      setData(result)
      toast.success('Pedido encontrado!')
      
      // Buscar rastreamento dos Correios se tiver código
      if (result.order?.trackingCode) {
        fetchCorreiosTracking(result.order.trackingCode)
      }
    } catch (err: any) {
      setError(err.message || 'Código de rastreamento não encontrado')
      toast.error(err.message || 'Código de rastreamento não encontrado')
    } finally {
      setLoading(false)
    }
  }

  const fetchCorreiosTracking = async (code: string) => {
    setLoadingCorreios(true)
    try {
      const response = await fetch(`/api/tracking/correios?code=${encodeURIComponent(code)}`)
      const result = await response.json()

      if (response.ok && result.success) {
        setCorreiosTracking(result)
      } else {
        // Não mostrar erro, apenas não exibir rastreamento
        setCorreiosTracking(null)
      }
    } catch (err) {
      // Silenciosamente falhar - não é crítico
      setCorreiosTracking(null)
    } finally {
      setLoadingCorreios(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              📦 Rastrear Pedido
            </h1>
            <p className="text-gray-600">
              Digite o código de rastreamento para acompanhar seu pedido
            </p>
          </div>

          {/* Formulário de Busca */}
          <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <input
                type="text"
                value={trackingCode}
                onChange={(e) => setTrackingCode(e.target.value.toUpperCase())}
                placeholder="Digite o código de rastreamento"
                className="flex-1 rounded-lg border border-gray-300 px-4 py-3 text-base focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading}
                className="px-6 sm:px-8 py-3 bg-amber-600 text-white rounded-lg font-semibold hover:bg-amber-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-base whitespace-nowrap"
              >
                {loading ? 'Buscando...' : 'Rastrear'}
              </button>
            </form>
          </div>

          {/* Erro */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-8">
              <div className="flex items-center gap-3">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <h3 className="text-lg font-semibold text-red-900">Código não encontrado</h3>
                  <p className="text-red-700">{error}</p>
                </div>
              </div>
            </div>
          )}

          {/* Resultado */}
          {data && (
            <div className="space-y-6">
              {/* Informações do Pedido */}
              <div className="bg-white rounded-lg shadow-lg p-4 sm:p-6">
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6">Informações do Pedido</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Número do Pedido</p>
                    <p className="text-lg font-semibold text-gray-900">#{data.order.orderNumber}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Data do Pedido</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {new Date(data.order.createdAt).toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Status do Pedido</p>
                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
                      statusLabels[data.order.status]?.color || 'bg-gray-100 text-gray-800'
                    }`}>
                      {statusLabels[data.order.status]?.label || data.order.status}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Status do Pagamento</p>
                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
                      paymentStatusLabels[data.order.paymentStatus]?.color || 'bg-gray-100 text-gray-800'
                    }`}>
                      {paymentStatusLabels[data.order.paymentStatus]?.label || data.order.paymentStatus}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Total</p>
                    <p className="text-lg font-semibold text-amber-600">
                      R$ {data.order.total.toFixed(2).replace('.', ',')}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Método de Pagamento</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {data.order.paymentMethod === 'pix' ? 'PIX' : 
                       data.order.paymentMethod === 'credit_card' ? 'Cartão de Crédito' :
                       data.order.paymentMethod === 'debit_card' ? 'Cartão de Débito' :
                       data.order.paymentMethod}
                    </p>
                  </div>
                </div>

                {/* Código de Rastreamento */}
                {data.order.trackingCode && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
                    <p className="text-sm font-medium text-blue-900 mb-2">📦 Código de Rastreamento</p>
                    <div className="flex items-center gap-4">
                      <p className="text-xl font-bold text-blue-600">{data.order.trackingCode}</p>
                      <a
                        href={`https://www.correios.com.br/precisa-de-ajuda/rastrear-objetos?tracking=${data.order.trackingCode}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-semibold"
                      >
                        Rastrear nos Correios
                      </a>
                    </div>
                  </div>
                )}
              </div>

              {/* Rastreamento em Tempo Real dos Correios */}
              {data.order.trackingCode && (
                <div className="bg-white rounded-lg shadow-lg p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">📍 Localização Atual do Pedido</h2>
                    {loadingCorreios && (
                      <div className="flex items-center gap-2 text-blue-600">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                        <span className="text-sm">Buscando atualizações...</span>
                      </div>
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
                                    {event.date && (
                                      <p>{new Date(event.date).toLocaleDateString('pt-BR')}</p>
                                    )}
                                    {event.time && (
                                      <p>{event.time}</p>
                                    )}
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
                  ) : loadingCorreios ? (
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
              )}

              {/* Itens do Pedido */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Itens do Pedido</h2>
                <div className="space-y-4">
                  {data.items.map((item, index) => (
                    <div key={index} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                        <ProductImage
                          src={item.images?.[0]}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{item.name}</h3>
                        <p className="text-sm text-gray-600">
                          Quantidade: {item.quantity} × R$ {item.price.toFixed(2).replace('.', ',')}
                        </p>
                      </div>
                      <p className="text-lg font-semibold text-gray-900">
                        R$ {item.subtotal.toFixed(2).replace('.', ',')}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Endereço de Entrega */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">📍 Endereço de Entrega</h2>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-gray-900 font-medium mb-1">{data.customer.name}</p>
                  <p className="text-gray-700">
                    {data.address.street}, {data.address.number}
                    {data.address.complement && ` - ${data.address.complement}`}
                  </p>
                  <p className="text-gray-700">
                    {data.address.neighborhood} - {data.address.city}/{data.address.state}
                  </p>
                  <p className="text-gray-700">CEP: {data.address.zipCode}</p>
                </div>
              </div>

              {/* Ações */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <div className="flex flex-col sm:flex-row gap-4">
                  <Link
                    href="/"
                    className="flex-1 px-6 py-3 bg-gray-200 text-gray-900 rounded-lg font-semibold hover:bg-gray-300 transition-colors text-center"
                  >
                    Voltar para Home
                  </Link>
                  <Link
                    href="/minha-conta/pedidos"
                    className="flex-1 px-6 py-3 bg-amber-600 text-white rounded-lg font-semibold hover:bg-amber-700 transition-colors text-center"
                  >
                    Ver Meus Pedidos
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Informações Úteis */}
          {!data && !error && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-blue-900 mb-3">ℹ️ Informações Úteis</h3>
              <ul className="space-y-2 text-blue-800">
                <li>• O código de rastreamento é enviado por email quando o pedido é despachado</li>
                <li>• Você também pode encontrar o código na área "Meus Pedidos"</li>
                <li>• O rastreamento pode levar algumas horas para aparecer no sistema dos Correios</li>
                <li>• Em caso de dúvidas, entre em contato conosco</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

