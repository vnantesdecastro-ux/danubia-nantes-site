import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { parseProductImages } from '@/lib/format'
import { requireAuth } from '@/lib/auth-server'
import { omitCommissionFields } from '@/lib/order-public'

export const dynamic = 'force-dynamic'

export async function GET(request: Request): Promise<Response> {
  try {
    const auth = await requireAuth(request)
    if (auth.error) return auth.error
    const user = auth.user

    const orders = await prisma.order.findMany({
      where: { userId: user.id },
      include: {
        address: true,
        items: { include: { product: true } },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(
      orders.map((order) =>
        omitCommissionFields({
          ...order,
          items: order.items.map((item) => ({
            ...item,
            name: item.product.name,
            slug: item.product.slug,
            images: parseProductImages(item.product.images),
          })),
        })
      )
    )
  } catch (error: any) {
    console.error('Error fetching orders:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar pedidos', details: error.message },
      { status: 500 }
    )
  }
}
