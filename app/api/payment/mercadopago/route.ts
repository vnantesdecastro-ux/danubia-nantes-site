import { NextResponse } from 'next/server'
import { MercadoPagoConfig, Preference } from 'mercadopago'
import { prisma } from '@/lib/prisma'
import { getSiteUrl } from '@/lib/format'
import { buildMercadoPagoItems } from '@/lib/coupon-math'
import { getAuthUser } from '@/lib/auth-server'
import { canReadOrder } from '@/lib/order-access'
import { paymentRequestSchema, zodMessage } from '@/lib/validators'
import { tooManyRequests } from '@/lib/rate-limit'
import { STORE_STATEMENT_DESCRIPTOR } from '@/lib/brand'

export const dynamic = 'force-dynamic'

function mpClient() {
  return new MercadoPagoConfig({
    accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN || '',
    options: { timeout: 5000 },
  })
}

function buildItems(order: {
  shipping: number
  discountAmount?: number | null
  items: { productId: string; quantity: number; price: number; product: { name: string } }[]
}) {
  // O valor cobrado é o total do pedido (já com desconto, se houver).
  // Não há split: 100% cai na conta Mercado Pago da loja.
  return buildMercadoPagoItems({
    items: order.items.map((item) => ({
      id: item.productId,
      title: item.product.name,
      quantity: item.quantity,
      unitPrice: item.price,
    })),
    shipping: order.shipping,
    discount: order.discountAmount || 0,
  })
}

export async function POST(request: Request) {
  const limited = tooManyRequests(request, 'payment', 30, 10 * 60 * 1000)
  if (limited) return limited

  try {
    const body = await request.json().catch(() => null)
    const parsed = paymentRequestSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: zodMessage(parsed.error) }, { status: 400 })
    }
    const { orderId, paymentMethod } = parsed.data

    if (!process.env.MERCADOPAGO_ACCESS_TOKEN) {
      return NextResponse.json({ error: 'Mercado Pago não configurado' }, { status: 503 })
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        address: true,
        items: { include: { product: true } },
      },
    })

    if (!order) {
      return NextResponse.json({ error: 'Pedido não encontrado' }, { status: 404 })
    }

    const authUser = await getAuthUser(request)
    if (!canReadOrder(authUser, order)) {
      return NextResponse.json({ error: 'Pedido não encontrado' }, { status: 404 })
    }

    if (!paymentMethod) {
      return NextResponse.json({ error: 'Método de pagamento inválido' }, { status: 400 })
    }

    const siteUrl = getSiteUrl()
    const payerName = order.customerName || order.address.name || 'Cliente'
    const payerEmail = order.customerEmail || order.address.email || undefined
    const payerPhone = order.customerPhone || order.address.phone || ''

    const paymentMethods =
      paymentMethod === 'pix'
        ? {
            excluded_payment_methods: [{ id: 'credit_card' }, { id: 'debit_card' }],
            excluded_payment_types: [] as { id: string }[],
            installments: 1,
          }
        : paymentMethod === 'debit_card'
          ? {
              excluded_payment_methods: [] as { id: string }[],
              excluded_payment_types: [{ id: 'credit_card' }, { id: 'ticket' }],
              installments: 1,
            }
          : {
              excluded_payment_methods: [] as { id: string }[],
              excluded_payment_types: [{ id: 'debit_card' }, { id: 'ticket' }],
              installments: 12,
            }

    const preference = new Preference(mpClient())
    const response = await preference.create({
      body: {
        items: buildItems(order),
        payer: {
          name: payerName,
          email: payerEmail,
          phone: { area_code: '', number: payerPhone },
        },
        payment_methods: paymentMethods,
        back_urls: {
          success: `${siteUrl}/checkout/sucesso?orderId=${orderId}&status=approved`,
          failure: `${siteUrl}/checkout/falha?orderId=${orderId}`,
          pending: `${siteUrl}/checkout/pendente?orderId=${orderId}`,
        },
        auto_return: 'approved',
        statement_descriptor: STORE_STATEMENT_DESCRIPTOR,
        external_reference: orderId,
        notification_url: `${siteUrl}/api/payment/webhook`,
      },
    })

    const responseAny = response as any
    return NextResponse.json({
      init_point: response.init_point,
      preference_id: response.id,
      qr_code: responseAny.point_of_interaction?.transaction_data?.qr_code || null,
      qr_code_base64: responseAny.point_of_interaction?.transaction_data?.qr_code_base64 || null,
      copy_paste: responseAny.point_of_interaction?.transaction_data?.qr_code || null,
      orderId,
    })
  } catch (error: any) {
    console.error('Error creating Mercado Pago payment:', error)
    return NextResponse.json({ error: 'Erro ao criar pagamento' }, { status: 500 })
  }
}
