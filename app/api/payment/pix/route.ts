import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  try {
    const { orderId } = await request.json()
    if (!orderId) {
      return NextResponse.json({ error: 'Order ID é obrigatório' }, { status: 400 })
    }

    const order = await prisma.order.findUnique({ where: { id: orderId } })
    if (!order) {
      return NextResponse.json({ error: 'Pedido não encontrado' }, { status: 404 })
    }

    return NextResponse.json({
      redirect: true,
      message: 'Use o checkout do Mercado Pago para PIX',
      orderId,
      amount: order.total,
    })
  } catch (error: any) {
    console.error('Error generating PIX payment:', error)
    return NextResponse.json(
      { error: 'Erro ao gerar pagamento PIX', details: error.message },
      { status: 500 }
    )
  }
}
