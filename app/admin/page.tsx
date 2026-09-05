'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { formatPrice } from '@/lib/utils'

interface User {
  id: string
  email: string
  name: string | null
  isAdmin: boolean
}

export default function AdminPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalProducts: 0,
    pendingOrders: 0,
    totalRevenue: 0,
  })

  useEffect(() => {
    checkAuth()
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      // Buscar estatísticas
      const [productsRes, ordersRes, financialRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/admin/orders'),
        fetch('/api/admin/financial'),
      ])

      if (productsRes.ok) {
        const products = await productsRes.json()
        setStats((prev) => ({ ...prev, totalProducts: products.length }))
      }

      if (ordersRes.ok) {
        const orders = await ordersRes.json()
        const pending = orders.filter((o: any) => o.status === 'PENDING' || o.paymentStatus === 'pending').length
        setStats((prev) => ({ ...prev, pendingOrders: pending }))
      }

      if (financialRes.ok) {
        const financial = await financialRes.json()
        setStats((prev) => ({ ...prev, totalRevenue: financial.totalRevenue || 0 }))
      }
    } catch (error) {
      console.error('Erro ao buscar estatísticas')
    }
  }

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
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/')
    toast.success('Logout realizado!')
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-lg">Carregando...</div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-4 sm:py-8">
      {/* Header Admin */}
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Painel Admin</h1>
              <p className="text-sm text-gray-600">Bem-vindo, {user.name || user.email}</p>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="/"
                className="px-4 py-2 text-sm text-gray-700 hover:text-amber-600 transition-colors"
              >
                Ver Site
              </Link>
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Sair
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Menu Admin */}
      <nav className="bg-white border-b">
        <div className="container mx-auto px-4">
          <div className="flex gap-6">
            <Link
              href="/admin"
              className="px-4 py-3 text-sm font-medium text-amber-600 border-b-2 border-amber-600"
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
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900">Dashboard</h2>
          <p className="text-gray-600 mt-2">Visão geral do sistema</p>
        </div>

        {/* Cards de Estatísticas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-600">Total de Produtos</h3>
            <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalProducts}</p>
            <Link href="/admin/produtos" className="text-sm text-amber-600 hover:text-amber-700 mt-2 inline-block">
              Ver produtos →
            </Link>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-600">Pedidos Pendentes</h3>
            <p className="text-3xl font-bold text-gray-900 mt-2">{stats.pendingOrders}</p>
            <Link href="/admin/pedidos" className="text-sm text-amber-600 hover:text-amber-700 mt-2 inline-block">
              Ver pedidos →
            </Link>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-600">Receita Total</h3>
            <p className="text-3xl font-bold text-gray-900 mt-2">{formatPrice(stats.totalRevenue)}</p>
            <Link href="/admin/financeiro" className="text-sm text-amber-600 hover:text-amber-700 mt-2 inline-block">
              Ver detalhes →
            </Link>
          </div>
        </div>

        {/* Ações Rápidas */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Ações Rápidas</h3>
          <div className="flex flex-wrap gap-4">
            <Link
              href="/admin/produtos/novo"
              className="px-6 py-3 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors"
            >
              + Adicionar Produto
            </Link>
            <Link
              href="/admin/produtos"
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Gerenciar Produtos
            </Link>
            <Link
              href="/admin/pedidos"
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Ver Pedidos
            </Link>
            <Link
              href="/admin/paginas"
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Editar Sobre e Contato
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}

