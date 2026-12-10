import { NextResponse } from 'next/server'
import { MercadoPagoConfig, Payment } from 'mercadopago'
import { prisma } from '@/lib/prisma'
import { isPaidOrder, mapMercadoPagoStatus } from '@/lib/format'
import { applyPaymentUpdate } from '@/lib/order-payment'
import { getAuthUser } from '@/lib/auth-server'
import { canReadOrder } from '@/lib/order-access'
import { paymentCoversOrder } from '@/lib/mercadopago-webhook'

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

    const authUser = await getAuthUser(request)
    if (!canReadOrder(authUser, order)) {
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
    if (mapped.paymentStatus === 'paid' && !paymentCoversOrder(found, order.total)) {
      console.error('[mercadopago] Status ignorado: valor divergente do pedido.', { orderId })
      return NextResponse.json({
        status: 'pending',
        paymentStatus: order.paymentStatus,
        orderStatus: order.status,
        orderNumber: order.orderNumber,
      })
    }
    await applyPaymentUpdate(orderId, mapped, found.id ? String(found.id) : order.paymentId)

    return NextResponse.json({
      status: found.status,
      paymentStatus: mapped.paymentStatus,
      orderStatus: mapped.orderStatus,
      orderNumber: order.orderNumber,
    })
  } catch (error: any) {
    console.error('Error checking payment status:', error)
    return NextResponse.json({ error: 'Erro ao verificar status do pagamento' }, { status: 500 })
  }
}
