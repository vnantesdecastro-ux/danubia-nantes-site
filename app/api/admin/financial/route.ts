import { NextResponse } from 'next/server'
import { db } from '@/lib/db-simple'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const period = searchParams.get('period') || 'all' // all, monthly, quarterly, semiannual, annual

    // Calcular períodos
    let dateFilter = ''
    switch (period) {
      case 'monthly':
        dateFilter = "AND createdAt >= date('now', '-1 month')"
        break
      case 'quarterly':
        dateFilter = "AND createdAt >= date('now', '-3 months')"
        break
      case 'semiannual':
        dateFilter = "AND createdAt >= date('now', '-6 months')"
        break
      case 'annual':
        dateFilter = "AND createdAt >= date('now', '-12 months')"
        break
      default:
        dateFilter = ''
    }

    // Total de receita (apenas pedidos pagos) com filtro de período
    const revenueResult = await db.get(
      `SELECT SUM(total) as total FROM orders WHERE paymentStatus = 'paid' ${dateFilter}`
    )
    const totalRevenue = revenueResult?.total || 0

    // Total de pedidos com filtro de período
    const ordersCount = await db.get(`SELECT COUNT(*) as count FROM orders WHERE 1=1 ${dateFilter}`)
    const totalOrders = ordersCount?.count || 0

    // Pedidos pagos com filtro de período
    const paidOrdersCount = await db.get(
      `SELECT COUNT(*) as count FROM orders WHERE paymentStatus = 'paid' ${dateFilter}`
    )
    const paidOrders = paidOrdersCount?.count || 0

    // Pedidos pendentes com filtro de período
    const pendingOrdersCount = await db.get(
      `SELECT COUNT(*) as count FROM orders WHERE paymentStatus = 'pending' ${dateFilter}`
    )
    const pendingOrders = pendingOrdersCount?.count || 0

    // Ticket médio com filtro de período
    const avgOrderResult = await db.get(`SELECT AVG(total) as avg FROM orders WHERE 1=1 ${dateFilter}`)
    const averageOrderValue = avgOrderResult?.avg || 0

    // Pedidos por status com filtro de período
    const ordersByStatusResult = await db.query(
      `SELECT status, COUNT(*) as count FROM orders WHERE 1=1 ${dateFilter} GROUP BY status`
    )
    const ordersByStatus: Record<string, number> = {}
    ordersByStatusResult.forEach((row: any) => {
      ordersByStatus[row.status] = row.count
    })

    // Pedidos recentes com filtro de período
    const recentOrdersResult = await db.query(
      `SELECT id, orderNumber, total, paymentStatus, createdAt FROM orders WHERE 1=1 ${dateFilter} ORDER BY createdAt DESC LIMIT 10`
    )
    const recentOrders = recentOrdersResult.map((order: any) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      total: order.total,
      paymentStatus: order.paymentStatus,
      createdAt: order.createdAt,
    }))

    // Receita por mês (ajustado conforme período)
    let revenuePeriodFilter = "AND createdAt >= date('now', '-6 months')"
    if (period === 'monthly') {
      revenuePeriodFilter = "AND createdAt >= date('now', '-1 month')"
    } else if (period === 'quarterly') {
      revenuePeriodFilter = "AND createdAt >= date('now', '-3 months')"
    } else if (period === 'semiannual') {
      revenuePeriodFilter = "AND createdAt >= date('now', '-6 months')"
    } else if (period === 'annual') {
      revenuePeriodFilter = "AND createdAt >= date('now', '-12 months')"
    }

    const revenueByMonthResult = await db.query(`
      SELECT 
        strftime('%Y-%m', createdAt) as month,
        SUM(total) as revenue
      FROM orders
      WHERE paymentStatus = 'paid'
        ${revenuePeriodFilter}
      GROUP BY strftime('%Y-%m', createdAt)
      ORDER BY month DESC
    `)
    const revenueByMonth = revenueByMonthResult.map((row: any) => ({
      month: row.month,
      revenue: row.revenue || 0,
    }))

    return NextResponse.json({
      period,
      totalRevenue,
      totalOrders,
      pendingOrders,
      paidOrders,
      averageOrderValue,
      ordersByStatus,
      revenueByMonth,
      recentOrders,
    })
  } catch (error: any) {
    console.error('Error fetching financial data:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar dados financeiros', details: error.message },
      { status: 500 }
    )
  }
}

