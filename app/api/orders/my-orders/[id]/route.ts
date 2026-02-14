import { NextResponse } from 'next/server'
import { db } from '@/lib/db-simple'
import { jwtVerify } from 'jose'

export const dynamic = 'force-dynamic'

const SECRET = new TextEncoder().encode(
  process.env.NEXTAUTH_SECRET || process.env.JWT_SECRET || 'default-secret-key-change-in-production'
)

async function getUserIdFromToken(request: Request): Promise<string | null> {
  try {
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null
    }

    const token = authHeader.substring(7)
    const { payload } = await jwtVerify(token, SECRET)
    return (payload.userId as string) || null
  } catch {
    return null
  }
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const userId = await getUserIdFromToken(request)

    if (!userId) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      )
    }

    // Buscar pedido
    const order = await db.get('SELECT * FROM orders WHERE id = ? AND "userId" = ?', [id, userId])

    if (!order) {
      return NextResponse.json(
        { error: 'Pedido não encontrado' },
        { status: 404 }
      )
    }

    // Buscar endereço
    const address = await db.get('SELECT * FROM addresses WHERE id = ?', [order.addressId])

    // Buscar itens
    const items = await db.all(
      `SELECT oi.*, p.name, p.images, p.slug, p.description
       FROM "orderItems" oi
       LEFT JOIN products p ON oi."productId" = p.id
       WHERE oi."orderId" = ?
       ORDER BY oi."createdAt"`,
      [order.id]
    )

    const formattedItems = items.map((item: any) => {
      let images = []
      try {
        if (item.images && typeof item.images === 'string' && item.images.trim() !== '') {
          images = JSON.parse(item.images)
        } else if (Array.isArray(item.images)) {
          images = item.images
        }
      } catch (e) {
        images = []
      }
      
      return {
        ...item,
        images,
      }
    })

    return NextResponse.json({
      ...order,
      address,
      items: formattedItems,
    })
  } catch (error: any) {
    console.error('Error fetching order:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar pedido', details: error.message },
      { status: 500 }
    )
  }
}

