import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/auth-server'
import { sendEmail } from '@/lib/email'
import { sendWhatsAppMessage } from '@/lib/whatsapp'
import { syncCommissionWithPayment } from '@/lib/order-payment'

export const dynamic = 'force-dynamic'

const statusLabels: Record<string, string> = {
  PENDING: 'Pendente',
  CONFIRMED: 'Confirmado',
  PAID: 'Pago',
  PROCESSING: 'Processando',
  SHIPPED: 'Enviado',
  DELIVERED: 'Entregue',
  CANCELLED: 'Cancelado',
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { error } = await requireAdmin(request)
    if (error) return error

    const { id } = await params
    const { status } = await request.json()

    if (!status || !statusLabels[status]) {
      return NextResponse.json({ error: 'Status inválido' }, { status: 400 })
    }

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        address: true,
        items: { include: { product: true } },
      },
    })

    if (!order) {
      return NextResponse.json({ error: 'Pedido não encontrado' }, { status: 404 })
    }

    await prisma.order.update({
      where: { id },
      data: { status },
    })
    await syncCommissionWithPayment(id)

    const customerName = order.customerName || order.address.name || 'Cliente'
    const customerEmail = order.customerEmail || order.address.email
    const customerPhone = order.customerPhone || order.address.phone
    const adminEmail = process.env.ADMIN_EMAIL || process.env.EMAIL_USER
    const adminPhone = process.env.WHATSAPP_ADMIN_PHONE

    if (status === 'DELIVERED' && customerEmail) {
      await sendEmail({
        to: customerEmail,
        subject: `Pedido #${order.orderNumber} foi entregue!`,
        html: `<p>Olá ${customerName}, seu pedido <strong>#${order.orderNumber}</strong> foi entregue.</p>`,
      }).catch((err) => console.error(err))
    }

    if (status === 'DELIVERED' && customerPhone) {
      await sendWhatsAppMessage(
        `Pedido #${order.orderNumber} entregue. Obrigado, ${customerName}!`,
        customerPhone
      ).catch((err) => console.error(err))
    }

    if (adminEmail) {
      await sendEmail({
        to: adminEmail,
        subject: `Pedido #${order.orderNumber}: ${statusLabels[status]}`,
        html: `<p>Pedido #${order.orderNumber} atualizado para ${statusLabels[status]}.</p>`,
      }).catch((err) => console.error(err))
    }

    if (adminPhone) {
      await sendWhatsAppMessage(
        `Pedido #${order.orderNumber} atualizado para ${statusLabels[status]}`,
        adminPhone
      ).catch((err) => console.error(err))
    }

    return NextResponse.json({ message: 'Status atualizado com sucesso' })
  } catch (error: any) {
    console.error('Error updating order status:', error)
    return NextResponse.json(
      { error: 'Erro ao atualizar status do pedido', details: error.message },
      { status: 500 }
    )
  }
}
