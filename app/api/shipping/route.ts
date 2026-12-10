import { NextResponse } from 'next/server'
import { quoteShipping } from '@/lib/shipping'
import { tooManyRequests } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  const limited = tooManyRequests(request, 'shipping', 40, 10 * 60 * 1000)
  if (limited) return limited

  try {
    const body = await request.json().catch(() => ({}))
    const peso = Number(body?.peso)
    const quote = await quoteShipping(
      String(body?.cepDestino || ''),
      Number.isFinite(peso) && peso > 0 ? peso : 0.3
    )
    if (quote.error) {
      return NextResponse.json({ error: quote.error }, { status: 400 })
    }
    return NextResponse.json({ opcoes: quote.opcoes, aviso: quote.aviso })
  } catch {
    return NextResponse.json({ error: 'Erro ao calcular frete' }, { status: 500 })
  }
}
