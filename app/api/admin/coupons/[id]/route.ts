import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/auth-server'
import { CouponError, isUniqueConflict, parseCouponWrite } from '@/lib/coupons'

export const dynamic = 'force-dynamic'

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(request: Request, { params }: RouteContext) {
  try {
    const { error } = await requireAdmin(request)
    if (error) return error

    const { id } = await params
    const coupon = await prisma.coupon.findUnique({
      where: { id },
      include: {
        payouts: {
          orderBy: { paidAt: 'desc' },
          include: {
            orders: {
              select: {
                id: true,
                orderNumber: true,
                commissionAmount: true,
                status: true,
                paymentStatus: true,
                createdAt: true,
              },
              orderBy: { createdAt: 'desc' },
            },
          },
        },
      },
    })

    if (!coupon) {
      return NextResponse.json({ error: 'Cupom não encontrado' }, { status: 404 })
    }

    return NextResponse.json(coupon)
  } catch (error) {
    console.error('Erro ao buscar cupom:', error)
    return NextResponse.json({ error: 'Erro ao buscar cupom' }, { status: 500 })
  }
}

export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    const { error } = await requireAdmin(request)
    if (error) return error

    const { id } = await params
    const existing = await prisma.coupon.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Cupom não encontrado' }, { status: 404 })
    }

    const data = parseCouponWrite(await request.json())
    const coupon = await prisma.coupon.update({ where: { id }, data })
    return NextResponse.json(coupon)
  } catch (error) {
    if (error instanceof CouponError) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    if (isUniqueConflict(error)) {
      return NextResponse.json({ error: 'Já existe um cupom com esse código.' }, { status: 409 })
    }
    console.error('Erro ao atualizar cupom:', error)
    return NextResponse.json({ error: 'Erro ao atualizar cupom' }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: RouteContext) {
  try {
    const { error } = await requireAdmin(request)
    if (error) return error

    const { id } = await params
    const existing = await prisma.coupon.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Cupom não encontrado' }, { status: 404 })
    }

    const orders = await prisma.order.count({ where: { couponId: id } })
    if (orders > 0) {
      return NextResponse.json(
        { error: 'Este cupom já tem pedidos. Desative-o em vez de excluir.' },
        { status: 409 }
      )
    }

    await prisma.coupon.delete({ where: { id } })
    return NextResponse.json({ message: 'Cupom excluído' })
  } catch (error) {
    console.error('Erro ao excluir cupom:', error)
    return NextResponse.json({ error: 'Erro ao excluir cupom' }, { status: 500 })
  }
}
