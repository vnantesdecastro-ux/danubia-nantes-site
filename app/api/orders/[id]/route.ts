import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { parseProductImages } from '@/lib/format'
import { getAuthUser } from '@/lib/auth-server'
import { omitCommissionFields } from '@/lib/order-public'

export const dynamic = 'force-dynamic'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        address: true,
        items: { include: { product: true } },
      },
    })

    if (!order) {
      return NextResponse.json({ error: 'Pedido não encontrado' }, { status: 404 })
    }

    const authUser = await getAuthUser(request)
    if (authUser && !authUser.isAdmin && order.userId && order.userId !== authUser.id) {
      return NextResponse.json({ error: 'Pedido não encontrado' }, { status: 404 })
    }

    const payload = {
      ...order,
      items: order.items.map((item) => ({
        ...item,
        name: item.product.name,
        slug: item.product.slug,
        images: parseProductImages(item.product.images),
      })),
    }

    return NextResponse.json(authUser?.isAdmin ? payload : omitCommissionFields(payload))
  } catch (error: any) {
    console.error('Error fetching order:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar pedido', details: error.message },
      { status: 500 }
    )
  }
}
