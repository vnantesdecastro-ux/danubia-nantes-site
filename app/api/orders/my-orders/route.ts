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

export async function GET(request: Request) {
  try {
    const userId = await getUserIdFromToken(request)

    if (!userId) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      )
    }

    // Buscar pedidos do usuário
    const orders = await db.all(
      `SELECT o.*, a.*
       FROM orders o
       LEFT JOIN addresses a ON o."addressId" = a.id
       WHERE o."userId" = ?
       ORDER BY o."createdAt" DESC`,
      [userId]
    )

    // Buscar itens para cada pedido
    for (const order of orders) {
      const items = await db.all(
        `SELECT oi.*, p.name, p.images, p.slug
         FROM "orderItems" oi
         LEFT JOIN products p ON oi."productId" = p.id
         WHERE oi."orderId" = ?
         ORDER BY oi."createdAt"`,
        [order.id]
      )
      
      order.items = items.map((item: any) => {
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
    }

    return NextResponse.json(orders)
  } catch (error: any) {
    console.error('Error fetching orders:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar pedidos', details: error.message },
      { status: 500 }
    )
  }
}




