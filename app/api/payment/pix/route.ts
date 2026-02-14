import { NextResponse } from 'next/server'
import { db } from '@/lib/db-simple'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { orderId } = body

    if (!orderId) {
      return NextResponse.json(
        { error: 'Order ID é obrigatório' },
        { status: 400 }
      )
    }

    // Buscar pedido
    const order = await db.get('SELECT * FROM orders WHERE id = ?', [orderId])

    if (!order) {
      return NextResponse.json(
        { error: 'Pedido não encontrado' },
        { status: 404 }
      )
    }

    // Aqui você integraria com uma API de pagamento PIX real
    // Por enquanto, vamos gerar um QR Code mockado
    // Para produção, use: Mercado Pago, Gerencianet, Asaas, etc.

    // Gerar código PIX (mock - substituir por integração real)
    const qrCodeData = `00020126580014BR.GOV.BCB.PIX0136${orderId}520400005303986540${order.total.toFixed(2)}5802BR5913DANUBIA NANTES6009SAO PAULO62070503***6304${generateCRC16(`00020126580014BR.GOV.BCB.PIX0136${orderId}520400005303986540${order.total.toFixed(2)}5802BR5913DANUBIA NANTES6009SAO PAULO62070503***`)}`

    // Gerar código copia e cola
    const copyPasteCode = qrCodeData

    // Atualizar status do pedido para aguardando pagamento
    await db.run(
      `UPDATE orders SET "paymentStatus" = 'pending', "updatedAt" = datetime('now') WHERE id = ?`,
      [orderId]
    )

    return NextResponse.json({
      qrCode: qrCodeData,
      copyPasteCode,
      orderId,
      amount: order.total,
      expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(), // 30 minutos
    })
  } catch (error: any) {
    console.error('Error generating PIX payment:', error)
    return NextResponse.json(
      { error: 'Erro ao gerar pagamento PIX', details: error.message },
      { status: 500 }
    )
  }
}

// Função auxiliar para gerar CRC16 (simplificada)
function generateCRC16(data: string): string {
  // Esta é uma implementação simplificada
  // Em produção, use a função CRC16 correta para PIX
  let crc = 0xFFFF
  for (let i = 0; i < data.length; i++) {
    crc ^= data.charCodeAt(i) << 8
    for (let j = 0; j < 8; j++) {
      if (crc & 0x8000) {
        crc = (crc << 1) ^ 0x1021
      } else {
        crc <<= 1
      }
    }
  }
  return (crc & 0xFFFF).toString(16).toUpperCase().padStart(4, '0')
}




