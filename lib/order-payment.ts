import { prisma } from './prisma'
import { computeCommissionCents, isCommissionablePayment, toCents, type CommissionType } from './coupon-math'

export async function syncCommissionWithPayment(orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true, coupon: true },
  })

  if (!order?.coupon || order.commissionPaid) return
  if (!isCommissionablePayment(order)) return
  if (order.commissionAmount > 0) return

  const quantity = order.items.reduce((sum, item) => sum + item.quantity, 0)
  const commissionCents = computeCommissionCents(
    toCents(order.subtotal),
    quantity,
    order.coupon.commissionType as CommissionType,
    order.coupon.commissionValue
  )
  if (commissionCents <= 0) return

  await prisma.order.update({
    where: { id: orderId },
    data: { commissionAmount: commissionCents / 100 },
  })
}

export async function applyPaymentUpdate(
  orderId: string,
  mapped: { paymentStatus: string; orderStatus: 'PENDING' | 'CONFIRMED' | 'CANCELLED' },
  paymentId?: string | null
) {
  const existing = await prisma.order.findUnique({
    where: { id: orderId },
    select: { id: true, paymentStatus: true },
  })
  if (!existing) return { found: false, becamePaid: false }

  const nextPaid = mapped.paymentStatus === 'paid'
  const alreadyPaid = existing.paymentStatus === 'paid'
  const paymentPatch = paymentId ? { paymentId: String(paymentId) } : {}

  if (alreadyPaid && (nextPaid || mapped.paymentStatus === 'pending')) {
    if (paymentId) {
      await prisma.order.update({ where: { id: orderId }, data: paymentPatch })
    }
    return { found: true, becamePaid: false }
  }

  if (nextPaid) {
    const claimed = await prisma.order.updateMany({
      where: { id: orderId, paymentStatus: { not: 'paid' } },
      data: {
        paymentStatus: 'paid',
        status: mapped.orderStatus,
        ...paymentPatch,
      },
    })
    if (claimed.count !== 1) return { found: true, becamePaid: false }
    await syncCommissionWithPayment(orderId)
    return { found: true, becamePaid: true }
  }

  await prisma.order.update({
    where: { id: orderId },
    data: {
      paymentStatus: mapped.paymentStatus,
      status: mapped.orderStatus,
      ...paymentPatch,
    },
  })
  return { found: true, becamePaid: false }
}
