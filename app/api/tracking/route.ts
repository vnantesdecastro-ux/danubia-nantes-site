import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { parseProductImages } from '@/lib/format'
import { tooManyRequests } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const limited = tooManyRequests(request, 'tracking', 30, 10 * 60 * 1000)
  if (limited) return limited

  try {
    const trackingCode = new URL(request.url).searchParams.get('code')
    if (!trackingCode) {
      return NextResponse.json({ error: 'Código de rastreamento é obrigatório' }, { status: 400 })
    }

    const order = await prisma.order.findFirst({
      where: { trackingCode: trackingCode.trim().toUpperCase() },
      include: {
        address: true,
        items: { include: { product: true } },
      },
    })

    if (!order) {
      return NextResponse.json({ error: 'Código de rastreamento não encontrado' }, { status: 404 })
    }

    return NextResponse.json({
      order: {
        orderNumber: order.orderNumber,
        status: order.status,
        paymentStatus: order.paymentStatus,
        total: order.total,
        paymentMethod: order.paymentMethod,
        trackingCode: order.trackingCode,
        createdAt: order.createdAt,
      },
      customer: {
        name: order.customerName || order.address.name,
      },
      address: {
        street: order.address.street,
        number: order.address.number,
        complement: order.address.complement,
        neighborhood: order.address.neighborhood,
        city: order.address.city,
        state: order.address.state,
        zipCode: order.address.zipCode,
      },
      items: order.items.map((item) => ({
        name: item.product.name,
        quantity: item.quantity,
        price: item.price,
        subtotal: item.quantity * item.price,
        slug: item.product.slug,
        images: parseProductImages(item.product.images),
      })),
    })
  } catch (error) {
    console.error('Error fetching tracking:', error)
    return NextResponse.json({ error: 'Erro ao buscar informações de rastreamento' }, { status: 500 })
  }
}
