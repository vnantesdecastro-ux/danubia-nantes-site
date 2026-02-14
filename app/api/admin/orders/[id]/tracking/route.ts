import { NextResponse } from 'next/server'
import { db } from '@/lib/db-simple'
import { sendEmail, getTrackingEmailTemplate } from '@/lib/email'
import { sendWhatsAppMessage, formatTrackingWhatsAppMessage } from '@/lib/whatsapp'

export const dynamic = 'force-dynamic'

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    const { trackingCode } = await request.json()

    await db.run(
      'UPDATE orders SET "trackingCode" = ?, status = ?, "updatedAt" = datetime(\'now\') WHERE id = ?',
      [trackingCode, 'SHIPPED', id]
    )

    // Buscar dados do pedido para notificações
    const order = await db.get('SELECT * FROM orders WHERE id = ?', [id])
    const address = await db.get('SELECT * FROM addresses WHERE id = ?', [order.addressId])
    
    if (order && address) {
      const trackingData = {
        orderNumber: order.orderNumber,
        customerName: address.name || 'Cliente',
        trackingCode,
      }

      // ===== NOTIFICAÇÕES PARA CLIENTE =====

      // Email para cliente
      if (address.email) {
        try {
          const emailHtml = getTrackingEmailTemplate(trackingData)
          await sendEmail({
            to: address.email,
            subject: `📦 Pedido #${order.orderNumber} foi enviado!`,
            html: emailHtml,
          })
          console.log('Email enviado para cliente sobre envio do pedido')
        } catch (emailError: any) {
          console.error('Erro ao enviar email para cliente:', emailError)
        }
      }

      // WhatsApp para cliente
      if (address.phone) {
        try {
          const whatsappMessage = formatTrackingWhatsAppMessage(trackingData)
          await sendWhatsAppMessage(whatsappMessage, address.phone)
          console.log('WhatsApp enviado para cliente sobre envio do pedido')
        } catch (whatsappError: any) {
          console.error('Erro ao enviar WhatsApp para cliente:', whatsappError)
        }
      }

      // ===== NOTIFICAÇÕES PARA ADMIN =====

      // Email para admin
      try {
        const adminEmail = process.env.ADMIN_EMAIL || process.env.EMAIL_USER
        if (adminEmail) {
          const adminEmailHtml = `
            <!DOCTYPE html>
            <html>
              <head>
                <meta charset="utf-8">
                <style>
                  body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                  .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                  .header { background: #10b981; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
                  .content { background: #f9fafb; padding: 20px; border: 1px solid #e5e7eb; }
                  .info-box { background: white; padding: 15px; border-radius: 8px; margin: 15px 0; }
                </style>
              </head>
              <body>
                <div class="container">
                  <div class="header">
                    <h1>📦 Pedido Enviado</h1>
                  </div>
                  <div class="content">
                    <div class="info-box">
                      <h2>Pedido #${order.orderNumber}</h2>
                      <p><strong>Cliente:</strong> ${address.name || 'Cliente'}</p>
                      <p><strong>Código de Rastreamento:</strong> ${trackingCode}</p>
                      <p><strong>Status:</strong> Enviado</p>
                    </div>
                    <p>O pedido foi enviado e o código de rastreamento foi adicionado.</p>
                  </div>
                </div>
              </body>
            </html>
          `
          await sendEmail({
            to: adminEmail,
            subject: `📦 Pedido #${order.orderNumber} foi enviado`,
            html: adminEmailHtml,
          })
          console.log('Email enviado para admin sobre envio do pedido')
        }
      } catch (emailError: any) {
        console.error('Erro ao enviar email para admin:', emailError)
      }

      // WhatsApp para admin
      try {
        const adminPhone = process.env.WHATSAPP_ADMIN_PHONE || '45988353357'
        const adminMessage = `📦 *PEDIDO ENVIADO*

Pedido #${order.orderNumber} foi enviado!

👤 Cliente: ${address.name || 'Cliente'}
🔍 Código: ${trackingCode}

O cliente foi notificado automaticamente.`
        await sendWhatsAppMessage(adminMessage, adminPhone)
        console.log('WhatsApp enviado para admin sobre envio do pedido')
      } catch (whatsappError: any) {
        console.error('Erro ao enviar WhatsApp para admin:', whatsappError)
      }
    }

    return NextResponse.json({ message: 'Código de rastreamento atualizado' })
  } catch (error: any) {
    console.error('Error updating tracking:', error)
    return NextResponse.json(
      { error: 'Erro ao atualizar código de rastreamento' },
      { status: 500 }
    )
  }
}

