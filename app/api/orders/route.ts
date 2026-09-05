import { NextResponse } from 'next/server'
import { randomUUID } from 'crypto'
import { prisma } from '@/lib/prisma'
import { generateOrderNumber } from '@/lib/utils'
import { parseProductImages } from '@/lib/format'
import { getAuthUser } from '@/lib/auth-server'
import { sendEmail, getNewOrderEmailTemplate } from '@/lib/email'
import { sendWhatsAppMessage, formatNewOrderWhatsAppMessage } from '@/lib/whatsapp'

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
  try {
    const body = await request.json()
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

    if (!items || items.length === 0) {
      return NextResponse.json({ error: 'Carrinho vazio' }, { status: 400 })
    }

    if (!address?.street || !address.number || !address.neighborhood || !address.city || !address.state || !address.zipCode) {
      return NextResponse.json({ error: 'Dados do endereço incompletos' }, { status: 400 })
    }

    if (!paymentMethod) {
      return NextResponse.json({ error: 'Método de pagamento é obrigatório' }, { status: 400 })
    }

    if (typeof subtotal !== 'number' || typeof shipping !== 'number' || typeof total !== 'number') {
      return NextResponse.json({ error: 'Valores inválidos' }, { status: 400 })
    }

    const authUser = await getAuthUser(request)
    const finalUserId = authUser?.id || userId || null
    const cleanZipCode = address.zipCode.toString().replace(/\D/g, '')
    const orderNumber = generateOrderNumber()

    const created = await prisma.$transaction(async (tx) => {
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
          subtotal,
          shipping,
          total,
          shippingMethod: shippingMethod || null,
          items: {
            create: items.map((item: any) => ({
              id: randomUUID(),
              productId: item.id,
              quantity: item.quantity,
              price: item.price,
              subtotal: item.price * item.quantity,
            })),
          },
        },
        include: { items: { include: { product: true } }, address: true },
      })

      for (const item of items) {
        const product = await tx.product.findUnique({ where: { id: item.id } })
        if (product?.trackQuantity) {
          await tx.product.update({
            where: { id: item.id },
            data: { quantity: { decrement: item.quantity } },
          })
        }
      }

      return order
    })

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
          subject: `Novo Pedido #${orderNumber} - Danúbia Nantes`,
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
        message: 'Pedido criado com sucesso',
      },
      { status: 201 }
    )
  } catch (error: any) {
    console.error('Error creating order:', error)
    return NextResponse.json(
      { error: 'Erro ao criar pedido', details: error.message || 'Erro desconhecido' },
      { status: 500 }
    )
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

    return NextResponse.json(orders.map(serializeOrder))
  } catch (error: any) {
    console.error('Error fetching orders:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar pedidos', details: error.message },
      { status: 500 }
    )
  }
}
