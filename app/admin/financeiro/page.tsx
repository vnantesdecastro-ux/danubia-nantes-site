'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { formatPrice } from '@/lib/utils'

interface FinancialData {
  totalRevenue: number
  totalOrders: number
  pendingOrders: number
  paidOrders: number
  averageOrderValue: number
  ordersByStatus: Record<string, number>
  revenueByMonth: Array<{ month: string; revenue: number }>
  recentOrders: Array<{
    id: string
    orderNumber: string
    total: number
    paymentStatus: string
    createdAt: string
  }>
}

export default function AdminFinancialPage() {
  const router = useRouter()
  const [data, setData] = useState<FinancialData | null>(null)
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const [period, setPeriod] = useState<'all' | 'monthly' | 'quarterly' | 'semiannual' | 'annual'>('all')

  useEffect(() => {
    checkAuth()
    fetchFinancialData()
  }, [period])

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

  const fetchFinancialData = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/admin/financial?period=${period}`)
      if (response.ok) {
        const data = await response.json()
        setData(data)
      }
    } catch (error) {
      console.error('Erro ao carregar dados financeiros')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-lg">Carregando...</div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-lg text-gray-600">Nenhum dado financeiro disponível.</div>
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
              <h1 className="text-2xl font-bold text-gray-900">Gestão Financeira</h1>
              <p className="text-sm text-gray-600">Visão geral financeira do negócio</p>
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
              className="px-4 py-3 text-sm font-medium text-gray-700 hover:text-amber-600 transition-colors"
            >
              Pedidos
            </Link>
            <Link
              href="/admin/financeiro"
              className="px-4 py-3 text-sm font-medium text-amber-600 border-b-2 border-amber-600"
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
        {/* Filtro de Período */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Período de Análise</h2>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setPeriod('all')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                period === 'all'
                  ? 'bg-amber-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Todos
            </button>
            <button
              onClick={() => setPeriod('monthly')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                period === 'monthly'
                  ? 'bg-amber-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Mensal
            </button>
            <button
              onClick={() => setPeriod('quarterly')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                period === 'quarterly'
                  ? 'bg-amber-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Trimestral
            </button>
            <button
              onClick={() => setPeriod('semiannual')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                period === 'semiannual'
                  ? 'bg-amber-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Semestral
            </button>
            <button
              onClick={() => setPeriod('annual')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                period === 'annual'
                  ? 'bg-amber-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Anual
            </button>
          </div>
        </div>

        {/* Cards de Resumo */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-600 mb-2">Receita Total</h3>
            <p className="text-3xl font-bold text-gray-900">{formatPrice(data.totalRevenue)}</p>
            <p className="text-xs text-gray-500 mt-2">Todos os pedidos pagos</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-600 mb-2">Total de Pedidos</h3>
            <p className="text-3xl font-bold text-gray-900">{data.totalOrders}</p>
            <p className="text-xs text-gray-500 mt-2">Todos os pedidos</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-600 mb-2">Pedidos Pagos</h3>
            <p className="text-3xl font-bold text-green-600">{data.paidOrders}</p>
            <p className="text-xs text-gray-500 mt-2">Com pagamento confirmado</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-600 mb-2">Ticket Médio</h3>
            <p className="text-3xl font-bold text-gray-900">{formatPrice(data.averageOrderValue)}</p>
            <p className="text-xs text-gray-500 mt-2">Valor médio por pedido</p>
          </div>
        </div>

        {/* Gráfico de Status */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Pedidos por Status
            {period !== 'all' && (
              <span className="text-sm font-normal text-gray-500 ml-2">
                ({period === 'monthly' ? 'Último mês' : 
                  period === 'quarterly' ? 'Últimos 3 meses' :
                  period === 'semiannual' ? 'Últimos 6 meses' :
                  'Último ano'})
              </span>
            )}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {Object.entries(data.ordersByStatus).map(([status, count]) => (
              <div key={status} className="text-center">
                <p className="text-2xl font-bold text-gray-900">{count}</p>
                <p className="text-sm text-gray-600 capitalize">{status.toLowerCase()}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Pedidos Recentes */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Pedidos Recentes</h2>
          {data.recentOrders.length === 0 ? (
            <p className="text-gray-600 text-center py-8">Nenhum pedido recente</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Pedido
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Data
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Valor
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status Pagamento
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {data.recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        #{order.orderNumber}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {new Date(order.createdAt).toLocaleDateString('pt-BR')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatPrice(order.total)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            order.paymentStatus === 'paid'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}
                        >
                          {order.paymentStatus === 'paid' ? 'Pago' : 'Pendente'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

