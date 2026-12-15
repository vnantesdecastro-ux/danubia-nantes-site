import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { randomUUID } from 'crypto'
import { prisma } from '@/lib/prisma'
import { generateOrderNumber } from '@/lib/utils'
import { parseProductImages } from '@/lib/format'
import { getAuthUser } from '@/lib/auth-server'
import { sendEmail, getNewOrderEmailTemplate } from '@/lib/email'
import { sendWhatsAppMessage, formatNewOrderWhatsAppMessage } from '@/lib/whatsapp'
import { fromCents } from '@/lib/coupon-math'
import { CouponError, priceOrder } from '@/lib/coupons'
import { REF_COOKIE } from '@/lib/ref-cookie'
import { omitCommissionFields } from '@/lib/order-public'
import { quoteShipping } from '@/lib/shipping'
import { tooManyRequests } from '@/lib/rate-limit'
import { orderSchema, zodMessage } from '@/lib/validators'
import { STORE_NAME } from '@/lib/brand'

export const dynamic = 'force-dynamic'

function serializeOrder(order: any) {
  return {
    ...order,
    items: (order.items || []).map((item: any) => ({
      ...item,
      name: item.product?.name,
      slug: item.product?.slug,
      images: parseProductImages(item.product?.images),
    })),
  }
}

export async function POST(request: Request) {
  const limited = tooManyRequests(request, 'order', 20, 10 * 60 * 1000)
  if (limited) return limited

  try {
    const body = await request.json().catch(() => null)
    const parsed = orderSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: zodMessage(parsed.error) }, { status: 400 })
    }

    const { items, address, paymentMethod, shippingMethod } = parsed.data
    const authUser = await getAuthUser(request)
    const finalUserId = authUser?.id || null
    const cleanZipCode = address.zipCode.replace(/\D/g, '')
    if (cleanZipCode.length !== 8) {
      return NextResponse.json({ error: 'CEP inválido' }, { status: 400 })
    }

    const units = items.reduce((sum, item) => sum + item.quantity, 0)
    const quote = await quoteShipping(cleanZipCode, units * 0.3)
    const chosen = quote.opcoes.find((option) => option.codigo === shippingMethod)
    if (quote.error || !chosen) {
      return NextResponse.json(
        { error: quote.error || 'Opção de frete inválida. Calcule o frete novamente.' },
        { status: 400 }
      )
    }
    const orderNumber = generateOrderNumber()
    const cookieStore = await cookies()
    const cookieCode = cookieStore.get(REF_COOKIE)?.value || ''
    const hasExplicitCoupon = parsed.data.couponCode !== undefined
    const rawCode = hasExplicitCoupon ? parsed.data.couponCode || '' : cookieCode

    const created = await prisma.$transaction(async (tx) => {
      const priced = await priceOrder(tx, items, rawCode, chosen.valor)

      const createdAddress = await tx.address.create({
        data: {
          id: randomUUID(),
          userId: finalUserId,
          name: address.name || authUser?.name || null,
          email: address.email || authUser?.email || null,
          phone: address.phone || null,
          label: address.label || 'Entrega',
          street: address.street,
          number: address.number,
          complement: address.complement || null,
          neighborhood: address.neighborhood,
          city: address.city,
          state: address.state,
          zipCode: cleanZipCode,
          isDefault: false,
        },
      })

      const order = await tx.order.create({
        data: {
          id: randomUUID(),
          orderNumber,
          userId: finalUserId,
          addressId: createdAddress.id,
          status: 'PENDING',
          paymentMethod,
          paymentStatus: 'pending',
          customerName: address.name || authUser?.name || null,
          customerEmail: address.email || authUser?.email || null,
          customerPhone: address.phone || null,
          subtotal: fromCents(priced.subtotalCents),
          shipping: fromCents(priced.shippingCents),
          discountAmount: fromCents(priced.discountCents),
          commissionAmount: fromCents(priced.commissionCents),
          total: fromCents(priced.totalCents),
          couponId: priced.coupon?.id || null,
          couponCode: priced.coupon?.code || null,
          commissionPaid: false,
          shippingMethod: shippingMethod || null,
          items: {
            create: priced.lines.map((line) => ({
              id: randomUUID(),
              productId: line.productId,
              quantity: line.quantity,
              price: line.price,
              subtotal: line.subtotal,
            })),
          },
        },
        include: { items: { include: { product: true } }, address: true },
      })

      for (const line of priced.lines) {
        if (line.trackQuantity) {
          const updated = await tx.product.updateMany({
            where: { id: line.productId, quantity: { gte: line.quantity } },
            data: { quantity: { decrement: line.quantity } },
          })
          if (updated.count !== 1) {
            throw new CouponError(`Estoque insuficiente para ${line.name}.`)
          }
        }
      }

      return order
    })

    const emailItems = created.items.map((item) => ({
      name: item.product.name,
      quantity: item.quantity,
      price: item.price,
      subtotal: item.subtotal,
    }))

    const orderData = {
      orderNumber,
      customerName: address.name || 'Cliente',
      customerEmail: address.email || '',
      customerPhone: address.phone || '',
      address,
      items: emailItems,
      subtotal: created.subtotal,
      shipping: created.shipping,
      discount: created.discountAmount,
      couponCode: created.couponCode,
      commissionAmount: created.commissionAmount,
      total: created.total,
      paymentMethod,
    }

    const adminPhone = process.env.WHATSAPP_ADMIN_PHONE
    if (adminPhone) {
      try {
        await sendWhatsAppMessage(formatNewOrderWhatsAppMessage(orderData), adminPhone)
      } catch (error) {
        console.error('Erro ao enviar WhatsApp (não crítico):', error)
      }
    }

    const adminEmail = process.env.ADMIN_EMAIL || process.env.EMAIL_USER
    if (adminEmail) {
      try {
        await sendEmail({
          to: adminEmail,
          subject: `Novo Pedido #${orderNumber} - ${STORE_NAME}`,
          html: getNewOrderEmailTemplate(orderData),
        })
      } catch (error) {
        console.error('Erro ao enviar email (não crítico):', error)
      }
    }

    return NextResponse.json(
      {
        orderId: created.id,
        orderNumber: created.orderNumber,
        subtotal: created.subtotal,
        discount: created.discountAmount,
        total: created.total,
        couponCode: created.couponCode,
        message: 'Pedido criado com sucesso',
      },
      { status: 201 }
    )
  } catch (error: any) {
    if (error instanceof CouponError || error?.name === 'CouponError') {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    console.error('Error creating order:', error)
    return NextResponse.json({ error: 'Erro ao criar pedido' }, { status: 500 })
  }
}

export async function GET(request: Request) {
  try {
    const authUser = await getAuthUser(request)
    if (!authUser) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
    }

    const orders = await prisma.order.findMany({
      where: authUser.isAdmin ? {} : { userId: authUser.id },
      include: {
        address: true,
        items: { include: { product: true } },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(
      orders.map((order) => {
        const serialized = serializeOrder(order)
        return authUser.isAdmin ? serialized : omitCommissionFields(serialized)
      })
    )
  } catch (error: any) {
    console.error('Error fetching orders:', error)
    return NextResponse.json({ error: 'Erro ao buscar pedidos' }, { status: 500 })
  }
}
