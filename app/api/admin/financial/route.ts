import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/auth-server'

export const dynamic = 'force-dynamic'

function sinceDate(period: string) {
  const now = new Date()
  switch (period) {
    case 'monthly':
      now.setMonth(now.getMonth() - 1)
      return now
    case 'quarterly':
      now.setMonth(now.getMonth() - 3)
      return now
    case 'semiannual':
      now.setMonth(now.getMonth() - 6)
      return now
    case 'annual':
      now.setFullYear(now.getFullYear() - 1)
      return now
    default:
      return null
  }
}

export async function GET(request: Request) {
  try {
    const { error } = await requireAdmin(request)
    if (error) return error

    const period = new URL(request.url).searchParams.get('period') || 'all'
    const gte = sinceDate(period)
    const createdAt = gte ? { gte } : undefined

    const [orders, paidOrders] = await Promise.all([
      prisma.order.findMany({
        where: createdAt ? { createdAt } : undefined,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.order.findMany({
        where: {
          paymentStatus: 'paid',
          ...(createdAt ? { createdAt } : {}),
        },
      }),
    ])

    const totalRevenue = paidOrders.reduce((sum, order) => sum + order.total, 0)
    const pendingOrders = orders.filter((order) => order.paymentStatus === 'pending').length
    const averageOrderValue = orders.length ? orders.reduce((sum, order) => sum + order.total, 0) / orders.length : 0

    const ordersByStatus: Record<string, number> = {}
    for (const order of orders) {
      ordersByStatus[order.status] = (ordersByStatus[order.status] || 0) + 1
    }

    const revenueByMonthMap = new Map<string, number>()
    for (const order of paidOrders) {
      const month = order.createdAt.toISOString().slice(0, 7)
      revenueByMonthMap.set(month, (revenueByMonthMap.get(month) || 0) + order.total)
    }

    return NextResponse.json({
      period,
      totalRevenue,
      totalOrders: orders.length,
      pendingOrders,
      paidOrders: paidOrders.length,
      averageOrderValue,
      ordersByStatus,
      revenueByMonth: Array.from(revenueByMonthMap.entries())
        .map(([month, revenue]) => ({ month, revenue }))
        .sort((a, b) => b.month.localeCompare(a.month)),
      recentOrders: orders.slice(0, 10).map((order) => ({
        id: order.id,
        orderNumber: order.orderNumber,
        total: order.total,
        paymentStatus: order.paymentStatus,
        createdAt: order.createdAt,
      })),
    })
  } catch (error: any) {
    console.error('Error fetching financial data:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar dados financeiros', details: error.message },
      { status: 500 }
    )
  }
}
