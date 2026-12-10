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
  await prisma.order.update({
    where: { id: orderId },
    data: {
      paymentStatus: mapped.paymentStatus,
      status: mapped.orderStatus,
      ...(paymentId ? { paymentId: String(paymentId) } : {}),
    },
  })
  await syncCommissionWithPayment(orderId)
}
