import { NextResponse } from 'next/server'
import { db } from '@/lib/db-simple'
import { sendEmail } from '@/lib/email'
import { sendWhatsAppMessage } from '@/lib/whatsapp'

export const dynamic = 'force-dynamic'

const statusLabels: Record<string, string> = {
  PENDING: 'Pendente',
  CONFIRMED: 'Confirmado',
  PROCESSING: 'Processando',
  SHIPPED: 'Enviado',
  DELIVERED: 'Entregue',
  CANCELLED: 'Cancelado',
  PAID: 'Pago',
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { status } = body

    console.log('PATCH /api/admin/orders/[id] - ID recebido:', id)
    console.log('Status recebido:', status)

    if (!status) {
      return NextResponse.json(
        { error: 'Status é obrigatório' },
        { status: 400 }
      )
    }

    // Buscar dados do pedido antes de atualizar
    const order = await db.get('SELECT * FROM orders WHERE id = ?', [id])
    console.log('Pedido encontrado:', order ? 'Sim' : 'Não')
    
    if (!order) {
      console.error('Pedido não encontrado com ID:', id)
      return NextResponse.json(
        { error: 'Pedido não encontrado' },
        { status: 404 }
      )
    }

    // Atualizar status
    const updateResult = await db.run(
      'UPDATE orders SET status = ?, "updatedAt" = datetime(\'now\') WHERE id = ?',
      [status, id]
    )
    console.log('Status atualizado. Linhas afetadas:', updateResult.changes)

    // Buscar endereço/cliente para notificação
    const address = await db.get('SELECT * FROM addresses WHERE id = ?', [order.addressId])
    
    // Buscar itens do pedido
    const orderItems = await db.all(
      `SELECT oi.*, p.name
       FROM "orderItems" oi
       LEFT JOIN products p ON oi."productId" = p.id
       WHERE oi."orderId" = ?`,
      [id]
    )

    // Se status for DELIVERED, enviar notificações de entrega
    if (status === 'DELIVERED') {
      try {
        // ===== NOTIFICAÇÕES PARA CLIENTE =====

        // Email para cliente
        if (address?.email) {
          try {
            const deliveredEmailHtml = `
              <!DOCTYPE html>
              <html>
                <head>
                  <meta charset="utf-8">
                  <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: #10b981; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                    .content { background: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; }
                    .success-box { background: #f0fdf4; border: 2px solid #10b981; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center; }
                  </style>
                </head>
                <body>
                  <div class="container">
                    <div class="header">
                      <h1>🎉 Pedido Entregue!</h1>
                    </div>
                    <div class="content">
                      <p>Olá <strong>${address.name || 'Cliente'}</strong>,</p>
                      <p>Ótimas notícias! Seu pedido <strong>#${order.orderNumber}</strong> foi entregue com sucesso!</p>
                      <div class="success-box">
                        <h2 style="color: #10b981; margin-top: 0;">✅ Entrega Confirmada</h2>
                        <p style="font-size: 18px; margin: 10px 0;">Seu pedido chegou ao destino!</p>
                      </div>
                      <p>Esperamos que você tenha gostado dos seus produtos personalizados!</p>
                      <p>Se tiver alguma dúvida ou precisar de ajuda, entre em contato conosco.</p>
                      <p>Obrigado por escolher a <strong>Danúbia Nantes Personalizados</strong>! ❤️</p>
                    </div>
                  </div>
                </body>
              </html>
            `
            await sendEmail({
              to: address.email,
              subject: `🎉 Pedido #${order.orderNumber} foi entregue!`,
              html: deliveredEmailHtml,
            })
            console.log('Email enviado para cliente sobre entrega')
          } catch (emailError: any) {
            console.error('Erro ao enviar email para cliente:', emailError)
          }
        }

        // WhatsApp para cliente
        if (address?.phone) {
          try {
            const clientMessage = `🎉 *PEDIDO ENTREGUE!*

Olá ${address.name || 'Cliente'}! 👋

Seu pedido #${order.orderNumber} foi entregue com sucesso!

✅ Entrega confirmada!

Esperamos que você tenha gostado dos seus produtos personalizados!

Se tiver alguma dúvida, entre em contato conosco.

Obrigado por escolher a Danúbia Nantes Personalizados! ❤️`
            await sendWhatsAppMessage(clientMessage, address.phone)
            console.log('WhatsApp enviado para cliente sobre entrega')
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
                      <h1>🎉 Pedido Entregue</h1>
                    </div>
                    <div class="content">
                      <div class="info-box">
                        <h2>Pedido #${order.orderNumber}</h2>
                        <p><strong>Cliente:</strong> ${address?.name || 'Cliente'}</p>
                        <p><strong>Status:</strong> Entregue</p>
                        <p><strong>Total:</strong> R$ ${order.total.toFixed(2).replace('.', ',')}</p>
                      </div>
                      <p>O pedido foi marcado como entregue e o cliente foi notificado automaticamente.</p>
                    </div>
                  </div>
                </body>
              </html>
            `
            await sendEmail({
              to: adminEmail,
              subject: `🎉 Pedido #${order.orderNumber} foi entregue`,
              html: adminEmailHtml,
            })
            console.log('Email enviado para admin sobre entrega')
          }
        } catch (emailError: any) {
          console.error('Erro ao enviar email para admin:', emailError)
        }

        // WhatsApp para admin
        try {
          const adminPhone = process.env.WHATSAPP_ADMIN_PHONE || '45988353357'
          const adminMessage = `🎉 *PEDIDO ENTREGUE*

Pedido #${order.orderNumber} foi entregue!

👤 Cliente: ${address?.name || 'Cliente'}
💰 Total: R$ ${order.total.toFixed(2).replace('.', ',')}

O cliente foi notificado automaticamente.`
          await sendWhatsAppMessage(adminMessage, adminPhone)
          console.log('WhatsApp enviado para admin sobre entrega')
        } catch (whatsappError: any) {
          console.error('Erro ao enviar WhatsApp para admin:', whatsappError)
        }
      } catch (error: any) {
        console.error('Erro ao enviar notificações de entrega:', error)
      }
    } else {
      // Para outros status, apenas notificar admin
      try {
        const adminPhone = process.env.WHATSAPP_ADMIN_PHONE || '45988353357'
        const itemsText = orderItems
          .map((item: any) => `  • ${item.name} x${item.quantity}`)
          .join('\n')

        const message = `📦 *STATUS DO PEDIDO ATUALIZADO*

Pedido: #${order.orderNumber}
Cliente: ${address?.name || 'Não informado'}
Telefone: ${address?.phone || 'Não informado'}

📋 *Novo Status:* ${statusLabels[status] || status}

🛍️ *Itens:*
${itemsText}

💰 *Total:* R$ ${order.total.toFixed(2).replace('.', ',')}

O status do pedido foi atualizado para: *${statusLabels[status] || status}*`

        await sendWhatsAppMessage(message, adminPhone)
        console.log('WhatsApp enviado para admin sobre mudança de status')
      } catch (whatsappError: any) {
        console.error('Erro ao enviar WhatsApp para admin:', whatsappError)
      }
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
