import { NextResponse } from 'next/server'
import { db } from '@/lib/db-simple'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  try {
    const orders = await db.query(`
      SELECT 
        o.id, o.orderNumber, o.status, o.paymentMethod, o.paymentStatus,
        o.subtotal, o.shipping, o.total, o.trackingCode, o.createdAt, o.updatedAt,
        o.userId, o.addressId,
        u.email as user_email,
        u.name as user_name,
        a.street,
        a.number,
        a.city,
        a.state,
        a.zipCode
      FROM orders o
      LEFT JOIN users u ON o.userId = u.id
      LEFT JOIN addresses a ON o.addressId = a.id
      ORDER BY o.createdAt DESC
    `)

    // Buscar itens de cada pedido
    const ordersWithItems = await Promise.all(
      orders.map(async (order: any) => {
        const items = await db.query(
          `
          SELECT oi.*, p.name as product_name
          FROM order_items oi
          JOIN products p ON oi.productId = p.id
          WHERE oi.orderId = ?
        `,
          [order.id]
        )

        return {
          ...order,
          user: order.user_email
            ? {
                email: order.user_email,
                name: order.user_name,
              }
            : null,
          address: {
            street: order.street,
            number: order.number,
            city: order.city,
            state: order.state,
            zipCode: order.zipCode,
          },
          items: items.map((item: any) => ({
            product: {
              name: item.product_name,
            },
            quantity: item.quantity,
            price: item.price,
          })),
        }
      })
    )

    return NextResponse.json(ordersWithItems)
  } catch (error: any) {
    console.error('Error fetching orders:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar pedidos', details: error.message },
      { status: 500 }
    )
  }
}

