import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { CouponError, quoteCoupon } from '@/lib/coupons'
import { REF_COOKIE } from '@/lib/ref-cookie'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const cookieStore = await cookies()
    const code = cookieStore.get(REF_COOKIE)?.value || ''
    if (!code) {
      return NextResponse.json({ valid: true, coupon: null })
    }

    const result = await quoteCoupon(code)
    if (!result) {
      return NextResponse.json({ valid: true, coupon: null })
    }
    return NextResponse.json(result)
  } catch (error) {
    if (error instanceof CouponError) {
      return NextResponse.json({ valid: false, coupon: null, error: error.message })
    }
    console.error('Erro ao ler cupom do link:', error)
    return NextResponse.json({ valid: false, coupon: null, error: 'Não foi possível ler o cupom.' }, { status: 500 })
  }
}
