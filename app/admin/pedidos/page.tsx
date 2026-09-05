'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { formatPrice } from '@/lib/utils'

interface Order {
  id: string
  orderNumber: string
  status: string
  total: number
  paymentMethod: string
  paymentStatus: string
  trackingCode: string | null
  createdAt: string
  user: {
    email: string
    name: string | null
  } | null
  address: {
    street: string
    number: string
    city: string
    state: string
    zipCode: string
  }
  items: Array<{
    product: {
      name: string
    }
    quantity: number
    price: number
  }>
}

const statusColors: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  CONFIRMED: 'bg-blue-100 text-blue-800',
  PROCESSING: 'bg-purple-100 text-purple-800',
  SHIPPED: 'bg-green-100 text-green-800',
  DELIVERED: 'bg-gray-100 text-gray-800',
  CANCELLED: 'bg-red-100 text-red-800',
  PAID: 'bg-green-100 text-green-800',
}

const statusLabels: Record<string, string> = {
  PENDING: 'Pendente',
  CONFIRMED: 'Confirmado',
  PROCESSING: 'Processando',
  SHIPPED: 'Enviado',
  DELIVERED: 'Entregue',
  CANCELLED: 'Cancelado',
  PAID: 'Pago',
}

const paymentStatusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  paid: 'bg-green-100 text-green-800',
  failed: 'bg-red-100 text-red-800',
  refunded: 'bg-gray-100 text-gray-800',
  cancelled: 'bg-red-100 text-red-800',
}

const paymentStatusLabels: Record<string, string> = {
  pending: 'Aguardando Pagamento',
  paid: 'Pagamento Concluído',
  failed: 'Pagamento Falhou',
  refunded: 'Reembolsado',
  cancelled: 'Cancelado',
}

export default function AdminOrdersPage() {
  const router = useRouter()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    checkAuth()
    fetchOrders()
  }, [])

  const checkAuth = async () => {
    try {
      const response = await fetch('/api/auth/me')
      const data = await response.json()

      if (!data.user || !data.user.isAdmin) {
        router.push('/login')
        return
      }

      setUser(data.user)
    } catch (error) {
      router.push('/login')
    }
  }

  const fetchOrders = async () => {
    try {
      const response = await fetch('/api/admin/orders')
      if (response.ok) {
        const data = await response.json()
        setOrders(data)
      }
    } catch (error) {
      toast.error('Erro ao carregar pedidos')
    } finally {
      setLoading(false)
    }
  }

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || 'Erro ao atualizar pedido')
      }

      toast.success('Status atualizado! WhatsApp enviado para admin.')
      fetchOrders()
    } catch (error: any) {
      console.error('Erro ao atualizar status:', error)
      toast.error(error.message || 'Erro ao atualizar status')
    }
  }

  const updateTrackingCode = async (orderId: string, trackingCode: string) => {
    try {
      const response = await fetch(`/api/admin/orders/${orderId}/tracking`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trackingCode }),
      })

      if (!response.ok) {
        throw new Error('Erro ao atualizar código de rastreamento')
      }

      toast.success('Código de rastreamento atualizado!')
      fetchOrders()
    } catch (error) {
      toast.error('Erro ao atualizar código')
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-lg">Carregando...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Admin */}
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Gerenciar Pedidos</h1>
              <p className="text-sm text-gray-600">Visualize e gerencie todos os pedidos</p>
            </div>
            <Link
              href="/admin"
              className="px-4 py-2 text-sm text-gray-700 hover:text-amber-600 transition-colors"
            >
              ← Voltar
            </Link>
          </div>
        </div>
      </header>

      {/* Menu Admin */}
      <nav className="bg-white border-b">
        <div className="container mx-auto px-4">
          <div className="flex gap-6">
            <Link
              href="/admin"
              className="px-4 py-3 text-sm font-medium text-gray-700 hover:text-amber-600 transition-colors"
            >
              Dashboard
            </Link>
            <Link
              href="/admin/produtos"
              className="px-4 py-3 text-sm font-medium text-gray-700 hover:text-amber-600 transition-colors"
            >
              Produtos
            </Link>
            <Link
              href="/admin/pedidos"
              className="px-4 py-3 text-sm font-medium text-amber-600 border-b-2 border-amber-600"
            >
              Pedidos
            </Link>
            <Link
              href="/admin/financeiro"
              className="px-4 py-3 text-sm font-medium text-gray-700 hover:text-amber-600 transition-colors"
            >
              Financeiro
            </Link>
            <Link
              href="/admin/paginas"
              className="px-4 py-3 text-sm font-medium text-gray-700 hover:text-amber-600 transition-colors"
            >
              Páginas
            </Link>
          </div>
        </div>
      </nav>

      {/* Conteúdo */}
      <main className="container mx-auto px-4 py-8">
        {orders.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <p className="text-gray-600">Nenhum pedido encontrado.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex items-start justify-between mb-4">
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
                  <div className="text-right">
                    <p className="text-lg font-bold text-gray-900 mb-2">{formatPrice(order.total)}</p>
                    <div className="flex flex-col gap-2 items-end">
                      <span
                        className={`inline-block px-3 py-1 text-xs font-semibold rounded-full ${
                          statusColors[order.status] || statusColors.PENDING
                        }`}
                      >
                        {statusLabels[order.status] || order.status}
                      </span>
                      <span
                        className={`inline-block px-3 py-1 text-xs font-semibold rounded-full ${
                          paymentStatusColors[order.paymentStatus] || 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {paymentStatusLabels[order.paymentStatus] || order.paymentStatus}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-sm font-medium text-gray-700">Cliente:</p>
                    <p className="text-sm text-gray-900">
                      {order.user?.name || order.user?.email || 'Não informado'}
                    </p>
                    <p className="text-sm text-gray-600">{order.user?.email}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">Endereço:</p>
                    <p className="text-sm text-gray-900">
                      {order.address.street}, {order.address.number}
                    </p>
                    <p className="text-sm text-gray-600">
                      {order.address.city}/{order.address.state} - CEP: {order.address.zipCode}
                    </p>
                  </div>
                </div>

                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">Produtos:</p>
                  <div className="space-y-1">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-sm">
                        <span className="text-gray-900">
                          {item.product.name} x {item.quantity}
                        </span>
                        <span className="text-gray-600">{formatPrice(item.price * item.quantity)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 items-center border-t pt-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Status:</label>
                    <select
                      value={order.status}
                      onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                      className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    >
                      <option value="PENDING">Pendente</option>
                      <option value="CONFIRMED">Confirmado</option>
                      <option value="PROCESSING">Processando</option>
                      <option value="SHIPPED">Enviado</option>
                      <option value="DELIVERED">Entregue</option>
                      <option value="CANCELLED">Cancelado</option>
                    </select>
                  </div>

                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Código de Rastreamento:
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        defaultValue={order.trackingCode || ''}
                        placeholder="Ex: AA123456789BR"
                        className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                        onBlur={(e) => {
                          if (e.target.value && e.target.value !== order.trackingCode) {
                            updateTrackingCode(order.id, e.target.value)
                          }
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-1">Pagamento:</p>
                    <p className="text-sm text-gray-600 capitalize mb-1">{order.paymentMethod}</p>
                    <span
                      className={`inline-block px-3 py-1 text-xs font-semibold rounded-full ${
                        paymentStatusColors[order.paymentStatus] || 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {paymentStatusLabels[order.paymentStatus] || order.paymentStatus}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

