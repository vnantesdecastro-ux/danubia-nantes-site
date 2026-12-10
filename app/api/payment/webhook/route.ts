import { NextResponse } from 'next/server'
import { MercadoPagoConfig, Payment } from 'mercadopago'
import { prisma } from '@/lib/prisma'
import { mapMercadoPagoStatus } from '@/lib/format'
import { sendEmail, getPaymentConfirmedEmailTemplate, getNewOrderEmailTemplate } from '@/lib/email'
import { sendWhatsAppMessage, formatPaymentConfirmedWhatsAppMessage } from '@/lib/whatsapp'
import { applyPaymentUpdate } from '@/lib/order-payment'

export const dynamic = 'force-dynamic'

function mpPayment() {
  return new Payment(
    new MercadoPagoConfig({
      accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN || '',
    })
  )
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { type, data } = body

    if (type !== 'payment' || !data?.id) {
      return NextResponse.json({ received: true })
    }

    const paymentData = await mpPayment().get({ id: data.id })
    const orderId = paymentData.external_reference
    if (!orderId) {
      return NextResponse.json({ received: true })
    }

    const mapped = mapMercadoPagoStatus(paymentData.status)

    await applyPaymentUpdate(orderId, mapped, String(data.id))

    if (mapped.paymentStatus !== 'paid') {
      return NextResponse.json({ received: true })
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        address: true,
        items: { include: { product: true } },
      },
    })

    if (!order) {
      return NextResponse.json({ received: true })
    }

    const items = order.items.map((item) => ({
      name: item.product.name,
      quantity: item.quantity,
      price: item.price,
      subtotal: item.price * item.quantity,
    }))

    const orderData = {
      orderNumber: order.orderNumber,
      customerName: order.customerName || order.address.name || 'Cliente',
      customerEmail: order.customerEmail || order.address.email || '',
      customerPhone: order.customerPhone || order.address.phone || '',
      address: {
        street: order.address.street,
        number: order.address.number,
        complement: order.address.complement || undefined,
        neighborhood: order.address.neighborhood,
        city: order.address.city,
        state: order.address.state,
        zipCode: order.address.zipCode,
      },
      items,
      subtotal: order.subtotal,
      shipping: order.shipping,
      discount: order.discountAmount,
      couponCode: order.couponCode,
      commissionAmount: order.commissionAmount,
      total: order.total,
      paymentMethod: order.paymentMethod || 'PIX',
    }

    const adminEmail = process.env.ADMIN_EMAIL || process.env.EMAIL_USER
    if (adminEmail) {
      await sendEmail({
        to: adminEmail,
        subject: `Pagamento Confirmado - Pedido #${order.orderNumber}`,
        html: getNewOrderEmailTemplate(orderData),
      }).catch((error) => console.error('Erro email admin:', error))
    }

    const adminPhone = process.env.WHATSAPP_ADMIN_PHONE
    if (adminPhone) {
      await sendWhatsAppMessage(formatPaymentConfirmedWhatsAppMessage(orderData), adminPhone).catch((error) =>
        console.error('Erro WhatsApp admin:', error)
      )
    }

    if (orderData.customerEmail) {
      await sendEmail({
        to: orderData.customerEmail,
        subject: `Pagamento Confirmado - Pedido #${order.orderNumber}`,
        html: getPaymentConfirmedEmailTemplate(orderData),
      }).catch((error) => console.error('Erro email cliente:', error))
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Error processing webhook:', error)
    return NextResponse.json({ received: true }, { status: 200 })
  }
}

export async function GET() {
  return NextResponse.json({ status: 'ok' })
}
