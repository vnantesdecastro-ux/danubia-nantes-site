import { NextResponse } from 'next/server'
import { db } from '@/lib/db-simple'
import { MercadoPagoConfig, Payment } from 'mercadopago'

export const dynamic = 'force-dynamic'

// Inicializar cliente Mercado Pago
const client = new MercadoPagoConfig({
  accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN || '',
})

const payment = new Payment(client)

// Função auxiliar para buscar pagamento por external_reference
async function findPaymentByOrderId(orderId: string): Promise<any | null> {
  try {
    // Usar a API de busca do Mercado Pago
    const response = await fetch(
      `https://api.mercadopago.com/v1/payments/search?external_reference=${orderId}`,
      {
        headers: {
          'Authorization': `Bearer ${process.env.MERCADOPAGO_ACCESS_TOKEN}`,
        },
      }
    )

    if (!response.ok) {
      return null
    }

    const data = await response.json()
    if (data.results && data.results.length > 0) {
      return data.results[0] // Retornar o pagamento mais recente
    }

    return null
  } catch (error) {
    console.error('Erro ao buscar pagamento:', error)
    return null
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const orderId = searchParams.get('orderId')

    if (!orderId) {
      return NextResponse.json(
        { error: 'Order ID é obrigatório' },
        { status: 400 }
      )
    }

    // Buscar pedido no banco
    const order = await db.get('SELECT * FROM orders WHERE id = ?', [orderId])

    if (!order) {
      return NextResponse.json(
        { error: 'Pedido não encontrado' },
        { status: 404 }
      )
    }

    // Se já está pago, retornar imediatamente
    if (order.paymentStatus === 'paid') {
      return NextResponse.json({
        status: 'paid',
        paymentStatus: 'paid',
        orderStatus: order.status,
        orderNumber: order.orderNumber,
      })
    }

    // Se tem paymentId, verificar no Mercado Pago
    if (order.paymentId) {
      try {
        const paymentData = await payment.get({ id: order.paymentId })

        // Atualizar status no banco se mudou
        let paymentStatus = order.paymentStatus
        let orderStatus = order.status

        if (paymentData.status === 'approved') {
          paymentStatus = 'paid'
          orderStatus = 'CONFIRMED'
          
          // Atualizar no banco
          await db.run(
            `UPDATE orders SET 
              "paymentStatus" = ?,
              status = ?,
              "updatedAt" = datetime('now')
             WHERE id = ?`,
            [paymentStatus, orderStatus, orderId]
          )
        } else if (paymentData.status === 'rejected' || paymentData.status === 'cancelled') {
          paymentStatus = 'failed'
        } else if (paymentData.status === 'in_process' || paymentData.status === 'pending') {
          paymentStatus = 'pending'
        }

        return NextResponse.json({
          status: paymentData.status,
          paymentStatus,
          orderStatus,
          orderNumber: order.orderNumber,
        })
      } catch (error: any) {
        console.error('Erro ao verificar pagamento no Mercado Pago:', error)
        // Se der erro, retornar status do banco
        return NextResponse.json({
          status: order.paymentStatus === 'paid' ? 'approved' : 'pending',
          paymentStatus: order.paymentStatus,
          orderStatus: order.status,
          orderNumber: order.orderNumber,
        })
      }
    }

    // Se não tem paymentId, tentar buscar pagamentos relacionados ao pedido
    // O Mercado Pago pode ter criado um pagamento relacionado ao external_reference
    const foundPayment = await findPaymentByOrderId(orderId)
    
    if (foundPayment) {
      // Atualizar paymentId no banco se não tiver
      if (!order.paymentId && foundPayment.id) {
        await db.run(
          `UPDATE orders SET "paymentId" = ? WHERE id = ?`,
          [foundPayment.id.toString(), orderId]
        )
      }

      // Verificar status do pagamento
      let paymentStatus = order.paymentStatus
      let orderStatus = order.status

      if (foundPayment.status === 'approved') {
        paymentStatus = 'paid'
        orderStatus = 'CONFIRMED'
        
        // Atualizar no banco
        await db.run(
          `UPDATE orders SET 
            "paymentStatus" = ?,
            status = ?,
            "paymentId" = ?,
            "updatedAt" = datetime('now')
           WHERE id = ?`,
          [paymentStatus, orderStatus, foundPayment.id.toString(), orderId]
        )
      } else if (foundPayment.status === 'rejected' || foundPayment.status === 'cancelled') {
        paymentStatus = 'failed'
      } else if (foundPayment.status === 'in_process' || foundPayment.status === 'pending') {
        paymentStatus = 'pending'
      }

      return NextResponse.json({
        status: foundPayment.status,
        paymentStatus,
        orderStatus,
        orderNumber: order.orderNumber,
      })
    }

    // Se não encontrou pagamentos, retornar status do banco
    return NextResponse.json({
      status: order.paymentStatus === 'paid' ? 'approved' : 'pending',
      paymentStatus: order.paymentStatus,
      orderStatus: order.status,
      orderNumber: order.orderNumber,
    })
  } catch (error: any) {
    console.error('Error checking payment status:', error)
    return NextResponse.json(
      { error: 'Erro ao verificar status do pagamento', details: error.message },
      { status: 500 }
    )
  }
}

