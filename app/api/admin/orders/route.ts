import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/auth-server'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  try {
    const { error } = await requireAdmin(request)
    if (error) return error

    const orders = await prisma.order.findMany({
      include: {
        user: { select: { email: true, name: true } },
        address: true,
        items: { include: { product: { select: { name: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(
      orders.map((order) => ({
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        subtotal: order.subtotal,
        shipping: order.shipping,
        total: order.total,
        couponCode: order.couponCode,
        discountAmount: order.discountAmount,
        commissionAmount: order.commissionAmount,
        commissionPaid: order.commissionPaid,
        trackingCode: order.trackingCode,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
        userId: order.userId,
        addressId: order.addressId,
        user: order.user,
        address: {
          street: order.address.street,
          number: order.address.number,
          city: order.address.city,
          state: order.address.state,
          zipCode: order.address.zipCode,
        },
        items: order.items.map((item) => ({
          product: { name: item.product.name },
          quantity: item.quantity,
          price: item.price,
        })),
      }))
    )
  } catch (error: any) {
    console.error('Error fetching orders:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar pedidos', details: error.message },
      { status: 500 }
    )
  }
}
