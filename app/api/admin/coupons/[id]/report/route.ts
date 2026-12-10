import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/auth-server'
import { commissionableOrderWhere } from '@/lib/coupons'
import { fromCents, toCents } from '@/lib/coupon-math'
import { resolvePeriod } from '@/lib/period'

export const dynamic = 'force-dynamic'

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { error } = await requireAdmin(request)
    if (error) return error

    const { id } = await params
    const coupon = await prisma.coupon.findUnique({ where: { id } })
    if (!coupon) {
      return NextResponse.json({ error: 'Cupom não encontrado' }, { status: 404 })
    }

    const url = new URL(request.url)
    const range = resolvePeriod({
      period: url.searchParams.get('period'),
      from: url.searchParams.get('from'),
      to: url.searchParams.get('to'),
    })

    const orders = await prisma.order.findMany({
      where: commissionableOrderWhere(id, range.createdAt),
      include: { items: true },
    })

    let revenueCents = 0
    let owedCents = 0
    let paidCents = 0
    let itemsSold = 0

    for (const order of orders) {
      revenueCents += toCents(order.total)
      itemsSold += order.items.reduce((sum, item) => sum + item.quantity, 0)
      const commissionCents = toCents(order.commissionAmount)
      if (order.commissionPaid) paidCents += commissionCents
      else owedCents += commissionCents
    }

    return NextResponse.json({
      period: range.period,
      paidOrders: orders.length,
      itemsSold,
      revenue: fromCents(revenueCents),
      commissionOwed: fromCents(owedCents),
      commissionPaid: fromCents(paidCents),
      refPath: `/?ref=${coupon.code}`,
      code: coupon.code,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erro ao montar o relatório'
    const status = message.includes('inválid') || message.includes('posterior') ? 400 : 500
    if (status === 500) console.error('Erro no relatório de cupom:', error)
    return NextResponse.json({ error: message }, { status })
  }
}
