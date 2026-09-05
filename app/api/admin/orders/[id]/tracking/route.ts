import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/auth-server'
import { sendEmail, getTrackingEmailTemplate } from '@/lib/email'
import { sendWhatsAppMessage, formatTrackingWhatsAppMessage } from '@/lib/whatsapp'

export const dynamic = 'force-dynamic'

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { error } = await requireAdmin(request)
    if (error) return error

    const { id } = await params
    const { trackingCode } = await request.json()

    if (!trackingCode) {
      return NextResponse.json({ error: 'Código de rastreamento é obrigatório' }, { status: 400 })
    }

    const order = await prisma.order.update({
      where: { id },
      data: {
        trackingCode: String(trackingCode).trim().toUpperCase(),
        status: 'SHIPPED',
      },
      include: { address: true },
    })

    const customerName = order.customerName || order.address.name || 'Cliente'
    const trackingData = {
      orderNumber: order.orderNumber,
      customerName,
      trackingCode: order.trackingCode!,
    }

    const customerEmail = order.customerEmail || order.address.email
    if (customerEmail) {
      await sendEmail({
        to: customerEmail,
        subject: `Pedido #${order.orderNumber} foi enviado!`,
        html: getTrackingEmailTemplate(trackingData),
      }).catch((err) => console.error(err))
    }

    const customerPhone = order.customerPhone || order.address.phone
    if (customerPhone) {
      await sendWhatsAppMessage(formatTrackingWhatsAppMessage(trackingData), customerPhone).catch((err) =>
        console.error(err)
      )
    }

    return NextResponse.json({ message: 'Código de rastreamento atualizado' })
  } catch (error: any) {
    console.error('Error updating tracking:', error)
    return NextResponse.json({ error: 'Erro ao atualizar código de rastreamento' }, { status: 500 })
  }
}
