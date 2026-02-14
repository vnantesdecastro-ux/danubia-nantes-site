import { NextResponse } from 'next/server'
import { db } from '@/lib/db-simple'
import { MercadoPagoConfig, Payment } from 'mercadopago'
import { sendEmail, getPaymentConfirmedEmailTemplate, getNewOrderEmailTemplate } from '@/lib/email'
import { sendWhatsAppMessage, formatPaymentConfirmedWhatsAppMessage, formatNewOrderWhatsAppMessage } from '@/lib/whatsapp'

export const dynamic = 'force-dynamic'

// Inicializar cliente Mercado Pago
const client = new MercadoPagoConfig({
  accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN || '',
})

const payment = new Payment(client)

// Webhook do Mercado Pago (POST)
export async function POST(request: Request) {
  try {
    console.log('=== WEBHOOK RECEBIDO ===')
    const body = await request.json()
    console.log('Body recebido:', JSON.stringify(body, null, 2))
    const { type, data } = body

    if (type !== 'payment' || !data?.id) {
      console.log('Tipo não é payment ou data.id não existe')
      return NextResponse.json({ received: true })
    }

    // Buscar informações do pagamento
    const paymentId = data.id
    console.log('Payment ID:', paymentId)
    
    let paymentData
    try {
      paymentData = await payment.get({ id: paymentId })
      console.log('Payment data:', JSON.stringify(paymentData, null, 2))
    } catch (error: any) {
      console.error('Erro ao buscar pagamento:', error)
      return NextResponse.json({ received: true }, { status: 200 })
    }

    // Buscar pedido pelo external_reference
    const orderId = paymentData.external_reference
    console.log('Order ID (external_reference):', orderId)
    
    if (!orderId) {
      console.log('Order ID não encontrado no external_reference')
      return NextResponse.json({ received: true })
    }

    // Atualizar status do pedido
    let paymentStatus = 'pending'
    let orderStatus = 'PENDING'

    if (paymentData.status === 'approved') {
      paymentStatus = 'paid'
      orderStatus = 'PAID'
    } else if (paymentData.status === 'rejected') {
      paymentStatus = 'failed'
      orderStatus = 'PENDING'
    } else if (paymentData.status === 'refunded') {
      paymentStatus = 'refunded'
      orderStatus = 'CANCELLED'
    } else if (paymentData.status === 'cancelled') {
      paymentStatus = 'cancelled'
      orderStatus = 'CANCELLED'
    } else if (paymentData.status === 'in_process' || paymentData.status === 'pending') {
      paymentStatus = 'pending'
      orderStatus = 'PENDING'
    }

    const updateResult = await db.run(
      `UPDATE orders SET 
        "paymentStatus" = ?,
        status = ?,
        "paymentId" = ?,
        "updatedAt" = datetime('now')
       WHERE id = ?`,
      [paymentStatus, orderStatus, paymentId, orderId]
    )

    console.log(`✅ Pedido ${orderId} atualizado: paymentStatus=${paymentStatus}, status=${orderStatus}`)
    console.log('Linhas afetadas:', updateResult.changes)

    // Se pagamento foi aprovado, enviar notificações
    if (paymentStatus === 'paid') {
      try {
        // Buscar dados completos do pedido
        const order = await db.get('SELECT * FROM orders WHERE id = ?', [orderId])
        if (!order) {
          console.error('Pedido não encontrado para notificações:', orderId)
          return NextResponse.json({ received: true })
        }

        // Buscar endereço/cliente
        const address = await db.get('SELECT * FROM addresses WHERE id = ?', [order.addressId])
        
        // Buscar itens do pedido
        const orderItems = await db.all(
          `SELECT oi.*, p.name, p.slug
           FROM "orderItems" oi
           LEFT JOIN products p ON oi."productId" = p.id
           WHERE oi."orderId" = ?`,
          [orderId]
        )

        // Preparar dados para notificações
        const items = orderItems.map((item: any) => ({
          name: item.name,
          quantity: item.quantity,
          price: item.price,
          subtotal: item.price * item.quantity,
        }))
        
        // Calcular subtotal (soma dos itens)
        const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0)
        
        // Calcular shipping (diferença entre total e subtotal)
        const shipping = order.total - subtotal

        const orderData = {
          orderNumber: order.orderNumber,
          customerName: address?.name || 'Cliente',
          customerEmail: address?.email || '',
          customerPhone: address?.phone || '',
          address: {
            street: address?.street || '',
            number: address?.number || '',
            complement: address?.complement || '',
            neighborhood: address?.neighborhood || '',
            city: address?.city || '',
            state: address?.state || '',
            zipCode: address?.zipCode || '',
          },
          items,
          subtotal,
          shipping,
          total: order.total,
          paymentMethod: order.paymentMethod || 'PIX',
        }

        // ===== NOTIFICAÇÕES PARA ADMIN =====
        
        // Email para admin
        try {
          const adminEmail = process.env.ADMIN_EMAIL || process.env.EMAIL_USER
          if (adminEmail) {
            const adminEmailHtml = getNewOrderEmailTemplate(orderData)
            await sendEmail({
              to: adminEmail,
              subject: `💰 Pagamento Confirmado - Novo Pedido #${order.orderNumber}`,
              html: adminEmailHtml,
            })
            console.log('Email enviado para admin sobre pagamento confirmado')
          }
        } catch (emailError: any) {
          console.error('Erro ao enviar email para admin:', emailError)
        }

        // WhatsApp para admin
        try {
          const adminPhone = process.env.WHATSAPP_ADMIN_PHONE || '45988353357'
          const adminMessage = formatPaymentConfirmedWhatsAppMessage({
            ...orderData,
            customerEmail: orderData.customerEmail || '',
            customerPhone: orderData.customerPhone || '',
          })
          await sendWhatsAppMessage(adminMessage, adminPhone)
          console.log('WhatsApp enviado para admin sobre pagamento aprovado')
        } catch (whatsappError: any) {
          console.error('Erro ao enviar WhatsApp para admin:', whatsappError)
        }

        // ===== NOTIFICAÇÕES PARA CLIENTE =====

        // Email para cliente
        if (orderData.customerEmail) {
          try {
            const emailHtml = getPaymentConfirmedEmailTemplate(orderData)
            await sendEmail({
              to: orderData.customerEmail,
              subject: `✅ Pagamento Confirmado - Pedido #${order.orderNumber}`,
              html: emailHtml,
            })
            console.log('Email enviado para cliente sobre pagamento confirmado')
          } catch (emailError: any) {
            console.error('Erro ao enviar email para cliente:', emailError)
          }
        }

        // WhatsApp para cliente
        if (orderData.customerPhone) {
          try {
            const clientMessage = `✅ *PAGAMENTO CONFIRMADO!*

Olá ${orderData.customerName}! 👋

Seu pagamento foi confirmado com sucesso!

📦 *Pedido:* #${order.orderNumber}
💰 *Total:* R$ ${order.total.toFixed(2).replace('.', ',')}

Seu pedido será processado em breve e você receberá atualizações por email e WhatsApp.

Obrigado por escolher a Danúbia Nantes Personalizados! ❤️`
            await sendWhatsAppMessage(clientMessage, orderData.customerPhone)
            console.log('WhatsApp enviado para cliente sobre pagamento confirmado')
          } catch (whatsappError: any) {
            console.error('Erro ao enviar WhatsApp para cliente:', whatsappError)
          }
        }
      } catch (notifError: any) {
        console.error('Erro ao enviar notificações de pagamento:', notifError)
        // Não interrompe o webhook se falhar
      }
    }

    return NextResponse.json({ received: true })
  } catch (error: any) {
    console.error('Error processing webhook:', error)
    // Sempre retornar 200 para o Mercado Pago não tentar reenviar
    return NextResponse.json({ received: true }, { status: 200 })
  }
}

// Endpoint GET para validação (Mercado Pago pode fazer GET antes do POST)
export async function GET(request: Request) {
  return NextResponse.json({ status: 'ok' })
}

