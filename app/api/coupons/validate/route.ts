import { NextResponse } from 'next/server'
import { CouponError, quoteCoupon } from '@/lib/coupons'
import { tooManyRequests } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  const limited = tooManyRequests(request, 'coupon', 30, 10 * 60 * 1000)
  if (limited) return limited

  try {
    const body = await request.json().catch(() => ({}))
    const code = typeof body.code === 'string' ? body.code : ''
    const result = await quoteCoupon(code, body.items)
    if (!result) {
      return NextResponse.json({ valid: true, coupon: null })
    }
    return NextResponse.json(result)
  } catch (error) {
    if (error instanceof CouponError) {
      return NextResponse.json({ valid: false, error: error.message }, { status: 400 })
    }
    console.error('Erro ao validar cupom:', error)
    return NextResponse.json({ valid: false, error: 'Não foi possível validar o cupom.' }, { status: 500 })
  }
}
