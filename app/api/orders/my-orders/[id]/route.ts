import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { parseProductImages } from '@/lib/format'
import { requireAuth } from '@/lib/auth-server'
import { omitCommissionFields } from '@/lib/order-public'

export const dynamic = 'force-dynamic'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
  try {
    const auth = await requireAuth(request)
    if (auth.error) return auth.error
    const user = auth.user

    const { id } = await params
    const order = await prisma.order.findFirst({
      where: { id, userId: user.id },
      include: {
        address: true,
        items: { include: { product: true } },
      },
    })

    if (!order) {
      return NextResponse.json({ error: 'Pedido não encontrado' }, { status: 404 })
    }

    return NextResponse.json(
      omitCommissionFields({
        ...order,
        items: order.items.map((item) => ({
          ...item,
          name: item.product.name,
          slug: item.product.slug,
          description: item.product.description,
          images: parseProductImages(item.product.images),
        })),
      })
    )
  } catch (error: any) {
    console.error('Error fetching order:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar pedido', details: error.message },
      { status: 500 }
    )
  }
}
