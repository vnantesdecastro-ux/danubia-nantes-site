import { NextResponse } from 'next/server'
import { db } from '@/lib/db-simple'

export const dynamic = 'force-dynamic'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const order = await db.get('SELECT * FROM orders WHERE id = ?', [id])

    if (!order) {
      return NextResponse.json(
        { error: 'Pedido não encontrado' },
        { status: 404 }
      )
    }

    // Buscar itens do pedido
    const items = await db.all(
      `SELECT oi.*, p.name, p.images, p.slug
       FROM "orderItems" oi
       LEFT JOIN products p ON oi."productId" = p.id
       WHERE oi."orderId" = ?`,
      [id]
    )

    // Buscar endereço
    const address = await db.get('SELECT * FROM addresses WHERE id = ?', [order.addressId])

    return NextResponse.json({
      ...order,
      items: items.map((item: any) => ({
        ...item,
        images: item.images ? JSON.parse(item.images) : [],
      })),
      address,
    })
  } catch (error: any) {
    console.error('Error fetching order:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar pedido', details: error.message },
      { status: 500 }
    )
  }
}




