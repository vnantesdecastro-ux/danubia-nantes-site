import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/auth-server'
import { commissionableOrderWhere } from '@/lib/coupons'
import { fromCents, toCents } from '@/lib/coupon-math'
import { resolvePeriod } from '@/lib/period'

export const dynamic = 'force-dynamic'

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { error } = await requireAdmin(request)
    if (error) return error

    const { id } = await params
    const coupon = await prisma.coupon.findUnique({ where: { id } })
    if (!coupon) {
      return NextResponse.json({ error: 'Cupom não encontrado' }, { status: 404 })
    }

    const body = await request.json().catch(() => ({}))
    const note = String(body.note || '').trim()
    if (note.length > 500) {
      return NextResponse.json({ error: 'A anotação pode ter no máximo 500 caracteres.' }, { status: 400 })
    }

    const range = resolvePeriod({
      period: typeof body.period === 'string' ? body.period : 'all',
      from: typeof body.from === 'string' ? body.from : '',
      to: typeof body.to === 'string' ? body.to : '',
    })

    const payout = await prisma.$transaction(async (tx) => {
      const orders = await tx.order.findMany({
        where: {
          ...commissionableOrderWhere(id, range.createdAt),
          commissionPaid: false,
          commissionAmount: { gt: 0 },
        },
      })
      if (orders.length === 0) return null

      const ids = orders.map((order) => order.id)
      const marked = await tx.order.updateMany({
        where: { id: { in: ids }, commissionPaid: false },
        data: { commissionPaid: true, commissionPaidAt: new Date() },
      })
      if (marked.count === 0) return null

      const fresh = await tx.order.findMany({
        where: { id: { in: ids }, commissionPaid: true, commissionPayoutId: null },
      })
      if (fresh.length === 0) return null

      const amountCents = fresh.reduce((sum, order) => sum + toCents(order.commissionAmount), 0)
      return tx.commissionPayout.create({
        data: {
          couponId: id,
          amount: fromCents(amountCents),
          note: note || null,
          paidAt: new Date(),
          orders: { connect: fresh.map((order) => ({ id: order.id })) },
        },
      })
    })

    if (!payout) {
      return NextResponse.json(
        { error: 'Não há comissão pendente neste período. Só entram pedidos com pagamento aprovado.' },
        { status: 400 }
      )
    }

    return NextResponse.json({
      id: payout.id,
      amount: payout.amount,
      paidAt: payout.paidAt,
      message: 'Comissão marcada como paga. O valor não sai do Mercado Pago — isto só registra a transferência que você fez.',
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erro ao marcar comissão como paga'
    const status = message.includes('inválid') || message.includes('posterior') ? 400 : 500
    if (status === 500) console.error('Erro ao marcar comissão:', error)
    return NextResponse.json({ error: message }, { status })
  }
}
