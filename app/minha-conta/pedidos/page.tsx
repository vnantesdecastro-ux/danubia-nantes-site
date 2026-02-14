'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { formatPrice } from '@/lib/utils'
import { getAuthToken, getUser } from '@/lib/auth-client'

interface Order {
  id: string
  orderNumber: string
  status: string
  paymentStatus: string
  total: number
  createdAt: string
  trackingCode: string | null
  items: any[]
  address: any
}

export default function MyOrdersPage() {
  const router = useRouter()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const user = getUser()
    if (!user) {
      router.push('/login')
      return
    }

    fetchOrders()
  }, [router])

  const fetchOrders = async () => {
    try {
      const token = getAuthToken()
      if (!token) {
        router.push('/login')
        return
      }

      const response = await fetch('/api/orders/my-orders', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        throw new Error('Erro ao buscar pedidos')
      }

      const data = await response.json()
      setOrders(data)
    } catch (error) {
      console.error('Error fetching orders:', error)
    } finally {
      setLoading(false)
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
        <div className="text-center">Carregando pedidos...</div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Meus Pedidos</h1>
        <Link
          href="/minha-conta"
          className="text-amber-600 hover:text-amber-700 font-medium"
        >
          ← Voltar para Minha Conta
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <p className="text-gray-600 mb-4">Você ainda não tem pedidos.</p>
          <Link
            href="/produtos"
            className="inline-block px-6 py-3 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors font-semibold"
          >
            Ver Produtos
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const statusInfo = getStatusLabel(order.status)
            const paymentInfo = getPaymentStatusLabel(order.paymentStatus)
            
            return (
              <div key={order.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      Pedido #{order.orderNumber}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {new Date(order.createdAt).toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                  <div className="flex flex-col md:flex-row gap-2 mt-2 md:mt-0">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusInfo.color}`}>
                      {statusInfo.label}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${paymentInfo.color}`}>
                      {paymentInfo.label}
                    </span>
                  </div>
                </div>

                <div className="border-t pt-4 mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-700">Total:</span>
                    <span className="text-xl font-bold text-amber-600">
                      {formatPrice(order.total)}
                    </span>
                  </div>

                  {order.trackingCode && (
                    <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                      <div className="flex items-center justify-between flex-wrap gap-3">
                        <div>
                          <p className="text-sm font-medium text-blue-900">📦 Código de Rastreamento</p>
                          <p className="text-lg font-bold text-blue-600">{order.trackingCode}</p>
                        </div>
                        <div className="flex gap-2">
                          <Link
                            href={`/minha-conta/pedidos/${order.id}`}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-semibold"
                          >
                            Verificar Pedido
                          </Link>
                          <a
                            href={`https://www.correios.com.br/precisa-de-ajuda/rastrear-objetos?tracking=${order.trackingCode}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors text-sm font-semibold"
                          >
                            Correios
                          </a>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="mt-4">
                    <Link
                      href={`/minha-conta/pedidos/${order.id}`}
                      className="text-amber-600 hover:text-amber-700 font-medium text-sm"
                    >
                      Ver Detalhes →
                    </Link>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}




