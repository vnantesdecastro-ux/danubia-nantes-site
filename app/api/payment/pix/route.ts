import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getAuthUser } from '@/lib/auth-server'
import { canReadOrder } from '@/lib/order-access'
import { paymentRequestSchema, zodMessage } from '@/lib/validators'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null)
    const parsed = paymentRequestSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: zodMessage(parsed.error) }, { status: 400 })
    }

    const order = await prisma.order.findUnique({ where: { id: parsed.data.orderId } })
    if (!order) {
      return NextResponse.json({ error: 'Pedido não encontrado' }, { status: 404 })
    }

    const authUser = await getAuthUser(request)
    if (!canReadOrder(authUser, order)) {
      return NextResponse.json({ error: 'Pedido não encontrado' }, { status: 404 })
    }

    return NextResponse.json({
      redirect: true,
      message: 'Use o checkout do Mercado Pago para PIX',
      orderId: order.id,
      amount: order.total,
    })
  } catch (error) {
    console.error('Error generating PIX payment:', error)
    return NextResponse.json({ error: 'Erro ao gerar pagamento PIX' }, { status: 500 })
  }
}
