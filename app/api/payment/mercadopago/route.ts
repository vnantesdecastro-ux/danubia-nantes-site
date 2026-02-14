import { NextResponse } from 'next/server'
import { db } from '@/lib/db-simple'
import { MercadoPagoConfig, Payment, Preference } from 'mercadopago'

export const dynamic = 'force-dynamic'

// Inicializar cliente Mercado Pago
const client = new MercadoPagoConfig({
  accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN || '',
  options: {
    timeout: 5000,
  },
})

const preference = new Preference(client)
const payment = new Payment(client)

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { orderId, paymentMethod } = body

    if (!orderId) {
      return NextResponse.json(
        { error: 'Order ID é obrigatório' },
        { status: 400 }
      )
    }

    // Buscar pedido
    const order = await db.get('SELECT * FROM orders WHERE id = ?', [orderId])

    if (!order) {
      return NextResponse.json(
        { error: 'Pedido não encontrado' },
        { status: 404 }
      )
    }

    // Buscar itens do pedido
    const orderItems = await db.all(
      `SELECT oi.*, p.name, p.images, p.slug
       FROM "orderItems" oi
       LEFT JOIN products p ON oi."productId" = p.id
       WHERE oi."orderId" = ?`,
      [orderId]
    )

    // Buscar endereço
    const address = await db.get('SELECT * FROM addresses WHERE id = ?', [order.addressId])

    if (paymentMethod === 'pix') {
      // Criar preferência PIX
      // Preparar items incluindo frete se houver
      const items = orderItems.map((item: any) => ({
        id: item.productId,
        title: item.name,
        quantity: item.quantity,
        unit_price: item.price,
        currency_id: 'BRL',
      }))

      // Adicionar frete como item separado se houver
      if (order.shipping && order.shipping > 0) {
        items.push({
          id: 'frete',
          title: 'Frete',
          quantity: 1,
          unit_price: order.shipping,
          currency_id: 'BRL',
        })
      }

      const preferenceData = {
        items: items,
        payer: {
          name: address?.name || 'Cliente',
          email: address?.email || 'cliente@example.com',
          phone: {
            area_code: '',
            number: address?.phone || '',
          },
        },
        payment_methods: {
          excluded_payment_methods: [{ id: 'credit_card' }, { id: 'debit_card' }],
          excluded_payment_types: [],
          installments: 1,
        },
        back_urls: {
          success: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/checkout/sucesso?orderId=${orderId}&status=approved`,
          failure: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/checkout/falha?orderId=${orderId}`,
          pending: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/checkout/pendente?orderId=${orderId}`,
        },
        auto_return: 'approved',
        statement_descriptor: 'DANUBIA NANTES',
        external_reference: orderId,
        notification_url: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/api/payment/webhook`,
      }

      const response = await preference.create({ body: preferenceData })

      // Para PIX, o QR Code vem na resposta
      // Usar 'as any' porque o tipo do Mercado Pago não inclui point_of_interaction no PreferenceResponse
      const responseAny = response as any
      const qrCode = responseAny.point_of_interaction?.transaction_data?.qr_code || 
                     responseAny.point_of_interaction?.transaction_data?.qr_code_base64 || null

      return NextResponse.json({
        init_point: response.init_point,
        preference_id: response.id,
        qr_code: qrCode,
        qr_code_base64: responseAny.point_of_interaction?.transaction_data?.qr_code_base64 || null,
        copy_paste: responseAny.point_of_interaction?.transaction_data?.qr_code || null,
        orderId,
      })
    } else if (paymentMethod === 'credit_card') {
      // Para cartão de crédito, criar preferência que permite parcelamento
      // Preparar items incluindo frete se houver
      const items = orderItems.map((item: any) => ({
        id: item.productId,
        title: item.name,
        quantity: item.quantity,
        unit_price: item.price,
        currency_id: 'BRL',
      }))

      // Adicionar frete como item separado se houver
      if (order.shipping && order.shipping > 0) {
        items.push({
          id: 'frete',
          title: 'Frete',
          quantity: 1,
          unit_price: order.shipping,
          currency_id: 'BRL',
        })
      }

      const preferenceData = {
        items: items,
        payer: {
          name: address?.name || 'Cliente',
          email: address?.email || 'cliente@example.com',
          phone: {
            area_code: '',
            number: address?.phone || '',
          },
        },
        payment_methods: {
          excluded_payment_methods: [],
          excluded_payment_types: [{ id: 'debit_card' }, { id: 'ticket' }],
          installments: 12, // Permitir até 12x
        },
        back_urls: {
          success: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/checkout/sucesso?orderId=${orderId}&status=approved`,
          failure: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/checkout/falha?orderId=${orderId}`,
          pending: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/checkout/pendente?orderId=${orderId}`,
        },
        auto_return: 'approved',
        statement_descriptor: 'DANUBIA NANTES',
        external_reference: orderId,
        notification_url: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/api/payment/webhook`,
      }

      console.log('Criando preferência Mercado Pago para cartão de crédito...')
      const response = await preference.create({ body: preferenceData })
      console.log('Preferência criada:', response.id)
      console.log('Init point:', response.init_point)

      if (!response.init_point) {
        console.error('init_point não retornado na resposta:', response)
        return NextResponse.json(
          { error: 'Link de pagamento não gerado pelo Mercado Pago' },
          { status: 500 }
        )
      }

      return NextResponse.json({
        init_point: response.init_point,
        preference_id: response.id,
        orderId,
      })
    } else if (paymentMethod === 'debit_card') {
      // Para cartão de débito, criar preferência sem parcelamento
      // Preparar items incluindo frete se houver
      const items = orderItems.map((item: any) => ({
        id: item.productId,
        title: item.name,
        quantity: item.quantity,
        unit_price: item.price,
        currency_id: 'BRL',
      }))

      // Adicionar frete como item separado se houver
      if (order.shipping && order.shipping > 0) {
        items.push({
          id: 'frete',
          title: 'Frete',
          quantity: 1,
          unit_price: order.shipping,
          currency_id: 'BRL',
        })
      }

      const preferenceData = {
        items: items,
        payer: {
          name: address?.name || 'Cliente',
          email: address?.email || 'cliente@example.com',
          phone: {
            area_code: '',
            number: address?.phone || '',
          },
        },
        payment_methods: {
          excluded_payment_methods: [],
          excluded_payment_types: [{ id: 'credit_card' }, { id: 'ticket' }],
          installments: 1, // Débito não permite parcelamento
        },
        back_urls: {
          success: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/checkout/sucesso?orderId=${orderId}&status=approved`,
          failure: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/checkout/falha?orderId=${orderId}`,
          pending: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/checkout/pendente?orderId=${orderId}`,
        },
        auto_return: 'approved',
        statement_descriptor: 'DANUBIA NANTES',
        external_reference: orderId,
        notification_url: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/api/payment/webhook`,
      }

      console.log('Criando preferência Mercado Pago para cartão de crédito...')
      const response = await preference.create({ body: preferenceData })
      console.log('Preferência criada:', response.id)
      console.log('Init point:', response.init_point)

      if (!response.init_point) {
        console.error('init_point não retornado na resposta:', response)
        return NextResponse.json(
          { error: 'Link de pagamento não gerado pelo Mercado Pago' },
          { status: 500 }
        )
      }

      return NextResponse.json({
        init_point: response.init_point,
        preference_id: response.id,
        orderId,
      })
    }

    return NextResponse.json(
      { error: 'Método de pagamento inválido' },
      { status: 400 }
    )
  } catch (error: any) {
    console.error('Error creating Mercado Pago payment:', error)
    console.error('Error stack:', error.stack)
    console.error('Error details:', {
      message: error.message,
      name: error.name,
      cause: error.cause,
    })
    return NextResponse.json(
      { 
        error: 'Erro ao criar pagamento', 
        details: error.message || 'Erro desconhecido',
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
      },
      { status: 500 }
    )
  }
}

// Webhook para receber notificações do Mercado Pago
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const paymentId = searchParams.get('data.id')
    const type = searchParams.get('type')

    if (!paymentId || type !== 'payment') {
      return NextResponse.json({ received: true })
    }

    // Buscar informações do pagamento
    const paymentData = await payment.get({ id: paymentId })

    // Buscar pedido pelo external_reference
    const orderId = paymentData.external_reference
    if (!orderId) {
      return NextResponse.json({ received: true })
    }

    // Atualizar status do pedido
    let paymentStatus = 'pending'
    if (paymentData.status === 'approved') {
      paymentStatus = 'paid'
    } else if (paymentData.status === 'rejected') {
      paymentStatus = 'failed'
    } else if (paymentData.status === 'refunded') {
      paymentStatus = 'refunded'
    } else if (paymentData.status === 'cancelled') {
      paymentStatus = 'cancelled'
    }

    await db.run(
      `UPDATE orders SET 
        "paymentStatus" = ?,
        "paymentId" = ?,
        "updatedAt" = datetime('now')
       WHERE id = ?`,
      [paymentStatus, paymentId, orderId]
    )

    // Se pagamento aprovado, atualizar status do pedido
    if (paymentStatus === 'paid') {
      await db.run(
        `UPDATE orders SET status = 'PAID', "updatedAt" = datetime('now') WHERE id = ?`,
        [orderId]
      )
    }

    return NextResponse.json({ received: true })
  } catch (error: any) {
    console.error('Error processing webhook:', error)
    return NextResponse.json({ received: true }, { status: 200 })
  }
}

