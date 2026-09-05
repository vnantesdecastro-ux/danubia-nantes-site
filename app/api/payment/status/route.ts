import { NextResponse } from 'next/server'
import { MercadoPagoConfig, Payment } from 'mercadopago'
import { prisma } from '@/lib/prisma'
import { isPaidOrder, mapMercadoPagoStatus } from '@/lib/format'

export const dynamic = 'force-dynamic'

async function findPaymentByOrderId(orderId: string) {
  try {
    const response = await fetch(
      `https://api.mercadopago.com/v1/payments/search?external_reference=${orderId}`,
      { headers: { Authorization: `Bearer ${process.env.MERCADOPAGO_ACCESS_TOKEN}` } }
    )
    if (!response.ok) return null
    const data = await response.json()
    return data.results?.[0] || null
  } catch {
    return null
  }
}

export async function GET(request: Request) {
  try {
    const orderId = new URL(request.url).searchParams.get('orderId')
    if (!orderId) {
      return NextResponse.json({ error: 'Order ID é obrigatório' }, { status: 400 })
    }

    const order = await prisma.order.findUnique({ where: { id: orderId } })
    if (!order) {
      return NextResponse.json({ error: 'Pedido não encontrado' }, { status: 404 })
    }

    if (isPaidOrder(order)) {
      return NextResponse.json({
        status: 'paid',
        paymentStatus: 'paid',
        orderStatus: order.status,
        orderNumber: order.orderNumber,
      })
    }

    const payment = new Payment(
      new MercadoPagoConfig({ accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN || '' })
    )

    const found = order.paymentId
      ? await payment.get({ id: order.paymentId }).catch(() => null)
      : await findPaymentByOrderId(orderId)

    if (!found) {
      return NextResponse.json({
        status: order.paymentStatus === 'paid' ? 'approved' : 'pending',
        paymentStatus: order.paymentStatus,
        orderStatus: order.status,
        orderNumber: order.orderNumber,
      })
    }

    const mapped = mapMercadoPagoStatus(found.status)
    await prisma.order.update({
      where: { id: orderId },
      data: {
        paymentStatus: mapped.paymentStatus,
        status: mapped.orderStatus,
        paymentId: String(found.id || order.paymentId || ''),
      },
    })

    return NextResponse.json({
      status: found.status,
      paymentStatus: mapped.paymentStatus,
      orderStatus: mapped.orderStatus,
      orderNumber: order.orderNumber,
    })
  } catch (error: any) {
    console.error('Error checking payment status:', error)
    return NextResponse.json(
      { error: 'Erro ao verificar status do pagamento', details: error.message },
      { status: 500 }
    )
  }
}
