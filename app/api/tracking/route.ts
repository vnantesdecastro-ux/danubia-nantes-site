import { NextResponse } from 'next/server'
import { db } from '@/lib/db-simple'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const trackingCode = searchParams.get('code')

    if (!trackingCode) {
      return NextResponse.json(
        { error: 'Código de rastreamento é obrigatório' },
        { status: 400 }
      )
    }

    // Buscar pedido pelo código de rastreamento
    const order = await db.get(
      `SELECT 
        o.id, o.orderNumber, o.status, o.paymentStatus, o.total, o.createdAt,
        o.trackingCode, o.paymentMethod,
        a.name as customerName, a.email as customerEmail, a.phone as customerPhone,
        a.street, a.number, a.complement, a.neighborhood, a.city, a.state, a.zipCode
      FROM orders o
      LEFT JOIN addresses a ON o.addressId = a.id
      WHERE o.trackingCode = ?`,
      [trackingCode.trim().toUpperCase()]
    )

    if (!order) {
      return NextResponse.json(
        { error: 'Código de rastreamento não encontrado' },
        { status: 404 }
      )
    }

    // Buscar itens do pedido
    const items = await db.all(
      `SELECT 
        oi.quantity, oi.price,
        p.name, p.slug, p.images
      FROM order_items oi
      LEFT JOIN products p ON oi.productId = p.id
      WHERE oi.orderId = ?
      ORDER BY oi.id`,
      [order.id]
    )

    // Formatar resposta
    const response = {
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
        name: order.customerName,
        email: order.customerEmail,
        phone: order.customerPhone,
      },
      address: {
        street: order.street,
        number: order.number,
        complement: order.complement,
        neighborhood: order.neighborhood,
        city: order.city,
        state: order.state,
        zipCode: order.zipCode,
      },
      items: items.map((item: any) => ({
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        subtotal: item.quantity * item.price,
        slug: item.slug,
        images: item.images ? JSON.parse(item.images) : [],
      })),
    }

    return NextResponse.json(response)
  } catch (error: any) {
    console.error('Error fetching tracking:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar informações de rastreamento' },
      { status: 500 }
    )
  }
}

