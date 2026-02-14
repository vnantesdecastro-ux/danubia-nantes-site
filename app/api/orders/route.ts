import { NextResponse } from 'next/server'
import { db } from '@/lib/db-simple'
import { generateOrderNumber } from '@/lib/utils'
import { randomUUID } from 'crypto'
import { sendEmail, getNewOrderEmailTemplate } from '@/lib/email'
import { sendWhatsAppMessage, formatNewOrderWhatsAppMessage } from '@/lib/whatsapp'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  try {
    console.log('=== INÍCIO CRIAÇÃO DE PEDIDO ===')
    let body
    try {
      body = await request.json()
      console.log('Body recebido:', JSON.stringify(body, null, 2))
    } catch (parseError: any) {
      console.error('Erro ao fazer parse do JSON:', parseError)
      return NextResponse.json(
        { error: 'Erro ao processar dados do pedido', details: parseError.message },
        { status: 400 }
      )
    }

    const {
      userId,
      items,
      address,
      paymentMethod,
      shipping,
      shippingMethod,
      total,
      subtotal,
    } = body

    // Validar dados
    if (!items || items.length === 0) {
      return NextResponse.json(
        { error: 'Carrinho vazio' },
        { status: 400 }
      )
    }

    if (!address) {
      return NextResponse.json(
        { error: 'Endereço é obrigatório' },
        { status: 400 }
      )
    }

    // Validar campos obrigatórios do endereço
    if (!address.street || !address.number || !address.neighborhood || !address.city || !address.state || !address.zipCode) {
      console.error('Endereço incompleto:', address)
      return NextResponse.json(
        { error: 'Dados do endereço incompletos. Verifique se todos os campos foram preenchidos.' },
        { status: 400 }
      )
    }

    // Validar paymentMethod
    if (!paymentMethod) {
      return NextResponse.json(
        { error: 'Método de pagamento é obrigatório' },
        { status: 400 }
      )
    }

    // Validar valores numéricos
    if (typeof subtotal !== 'number' || typeof shipping !== 'number' || typeof total !== 'number') {
      return NextResponse.json(
        { error: 'Valores inválidos' },
        { status: 400 }
      )
    }

    // Tentar pegar userId do token se não veio no body
    let finalUserId = userId
    if (!finalUserId) {
      try {
        const authHeader = request.headers.get('authorization')
        if (authHeader && authHeader.startsWith('Bearer ')) {
          const { jwtVerify } = await import('jose')
          const SECRET = new TextEncoder().encode(
            process.env.NEXTAUTH_SECRET || process.env.JWT_SECRET || 'default-secret-key-change-in-production'
          )
          const token = authHeader.substring(7)
          const { payload } = await jwtVerify(token, SECRET)
          finalUserId = payload.userId as string
        }
      } catch (e) {
        // Usuário não autenticado
      }
    }
    
    // Criar endereço
    const addressId = randomUUID()
    // Limpar CEP (remover formatação)
    const cleanZipCode = address.zipCode.toString().replace(/\D/g, '')
    
    // Se não tiver userId, usar string vazia para addresses (campo é NOT NULL)
    const addressUserId = finalUserId || ''
    
    try {
      await db.run(
        `INSERT INTO addresses (id, "userId", label, street, number, complement, neighborhood, city, state, "zipCode", "isDefault", "createdAt", "updatedAt")
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
        [
          addressId,
          addressUserId,
          address.label || 'Entrega',
          address.street,
          address.number,
          address.complement || null,
          address.neighborhood,
          address.city,
          address.state,
          cleanZipCode,
          0, // isDefault
        ]
      )
    } catch (dbError: any) {
      console.error('Erro ao inserir endereço no banco:', dbError)
      return NextResponse.json(
        { error: 'Erro ao salvar endereço', details: dbError.message },
        { status: 500 }
      )
    }

    // Criar pedido
    const orderNumber = generateOrderNumber()
    const orderId = randomUUID()
    
    // Se não tiver userId ainda, tentar buscar do token novamente (caso não tenha sido buscado antes)
    if (!finalUserId) {
      try {
        const authHeader = request.headers.get('authorization')
        if (authHeader && authHeader.startsWith('Bearer ')) {
          const { jwtVerify } = await import('jose')
          const SECRET = new TextEncoder().encode(
            process.env.NEXTAUTH_SECRET || process.env.JWT_SECRET || 'default-secret-key-change-in-production'
          )
          const token = authHeader.substring(7)
          const { payload } = await jwtVerify(token, SECRET)
          finalUserId = payload.userId as string
        }
      } catch (e) {
        // Usuário não autenticado
      }
    }
    
    try {
      await db.run(
        `INSERT INTO orders (id, "orderNumber", "userId", "addressId", status, "paymentMethod", "paymentStatus", subtotal, shipping, total, "shippingMethod", "createdAt", "updatedAt")
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
        [
          orderId,
          orderNumber,
          finalUserId || null,
          addressId,
          'PENDING',
          paymentMethod,
          'pending',
          subtotal,
          shipping,
          total,
          shippingMethod || null,
        ]
      )
    } catch (orderError: any) {
      console.error('Erro ao criar pedido no banco:', orderError)
      // Tentar remover o endereço criado
      try {
        await db.run('DELETE FROM addresses WHERE id = ?', [addressId])
      } catch (rollbackError) {
        console.error('Erro ao fazer rollback do endereço:', rollbackError)
      }
      return NextResponse.json(
        { error: 'Erro ao criar pedido', details: orderError.message },
        { status: 500 }
      )
    }

    // Criar itens do pedido
    try {
      for (const item of items) {
        const itemId = randomUUID()
        await db.run(
          `INSERT INTO "orderItems" (id, "orderId", "productId", quantity, price, subtotal, "createdAt", "updatedAt")
           VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
          [
            itemId,
            orderId,
            item.id,
            item.quantity,
            item.price,
            item.price * item.quantity,
          ]
        )

        // Atualizar estoque se necessário
        const product = await db.get('SELECT "trackQuantity", quantity FROM products WHERE id = ?', [item.id])
        if (product && product.trackQuantity === 1) {
          await db.run(
            'UPDATE products SET quantity = quantity - ?, "updatedAt" = datetime("now") WHERE id = ?',
            [item.quantity, item.id]
          )
        }
      }
    } catch (itemsError: any) {
      console.error('Erro ao criar itens do pedido:', itemsError)
      // Tentar remover o pedido e endereço criados (rollback)
      try {
        await db.run('DELETE FROM orders WHERE id = ?', [orderId])
        await db.run('DELETE FROM addresses WHERE id = ?', [addressId])
      } catch (rollbackError) {
        console.error('Erro ao fazer rollback:', rollbackError)
      }
      return NextResponse.json(
        { error: 'Erro ao criar itens do pedido', details: itemsError.message },
        { status: 500 }
      )
    }

    // Preparar dados do pedido para notificações
    const orderData = {
      orderNumber,
      customerName: address.name || 'Cliente',
      customerEmail: address.email || '',
      customerPhone: address.phone || '',
      address,
      items,
      subtotal,
      shipping,
      total,
      paymentMethod,
    }

    // Enviar notificações (não bloquear se falhar)
    try {
      const adminPhone = process.env.WHATSAPP_ADMIN_PHONE || '45988353357'
      const whatsappMessage = formatNewOrderWhatsAppMessage(orderData)
      await sendWhatsAppMessage(whatsappMessage, adminPhone)
    } catch (notifError: any) {
      console.error('Erro ao enviar WhatsApp (não crítico):', notifError)
      // Não interrompe o pedido se falhar
    }

    try {
      const adminEmail = process.env.ADMIN_EMAIL || 'victornantes509@gmail.com'
      const emailHtml = getNewOrderEmailTemplate(orderData)
      await sendEmail({
        to: adminEmail,
        subject: `🛒 Novo Pedido #${orderNumber} - Danúbia Nantes`,
        html: emailHtml,
      })
    } catch (emailError: any) {
      console.error('Erro ao enviar email (não crítico):', emailError)
      // Não interrompe o pedido se falhar
    }

    return NextResponse.json(
      {
        orderId,
        orderNumber,
        message: 'Pedido criado com sucesso',
      },
      { status: 201 }
    )
  } catch (error: any) {
    console.error('Error creating order:', error)
    console.error('Error stack:', error.stack)
    return NextResponse.json(
      { error: 'Erro ao criar pedido', details: error.message || 'Erro desconhecido' },
      { status: 500 }
    )
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json(
        { error: 'UserId é obrigatório' },
        { status: 400 }
      )
    }

    const orders = await db.all(
      `SELECT o.*, a.*
       FROM orders o
       LEFT JOIN addresses a ON o."addressId" = a.id
       WHERE o."userId" = ?
       ORDER BY o."createdAt" DESC`,
      [userId]
    )

    // Buscar itens para cada pedido
    for (const order of orders) {
      const items = await db.all(
        `SELECT oi.*, p.name, p.images, p.slug
         FROM "orderItems" oi
         LEFT JOIN products p ON oi."productId" = p.id
         WHERE oi."orderId" = ?`,
        [order.id]
      )
      order.items = items.map((item: any) => ({
        ...item,
        images: item.images ? JSON.parse(item.images) : [],
      }))
    }

    return NextResponse.json(orders)
  } catch (error: any) {
    console.error('Error fetching orders:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar pedidos', details: error.message },
      { status: 500 }
    )
  }
}
