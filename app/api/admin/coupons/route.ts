import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/auth-server'
import { CouponError, isUniqueConflict, parseCouponWrite } from '@/lib/coupons'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  try {
    const { error } = await requireAdmin(request)
    if (error) return error

    const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } })
    const uses = await prisma.order.groupBy({
      by: ['couponId'],
      where: {
        couponId: { not: null },
        status: { not: 'CANCELLED' },
        paymentStatus: { notIn: ['cancelled', 'refunded', 'failed'] },
      },
      _count: { _all: true },
    })
    const usesByCoupon = new Map(uses.map((row) => [row.couponId, row._count._all]))

    return NextResponse.json(
      coupons.map((coupon) => ({
        ...coupon,
        uses: usesByCoupon.get(coupon.id) || 0,
      }))
    )
  } catch (error) {
    console.error('Erro ao listar cupons:', error)
    return NextResponse.json({ error: 'Erro ao listar cupons' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const { error } = await requireAdmin(request)
    if (error) return error

    const body = await request.json()
    const data = parseCouponWrite(body)
    const coupon = await prisma.coupon.create({ data })
    return NextResponse.json(coupon, { status: 201 })
  } catch (error) {
    if (error instanceof CouponError) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    if (isUniqueConflict(error)) {
      return NextResponse.json({ error: 'Já existe um cupom com esse código.' }, { status: 409 })
    }
    console.error('Erro ao criar cupom:', error)
    return NextResponse.json({ error: 'Erro ao criar cupom' }, { status: 500 })
  }
}
