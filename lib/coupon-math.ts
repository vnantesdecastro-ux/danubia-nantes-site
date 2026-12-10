export type CommissionType = 'FIXED_PER_UNIT' | 'PERCENT'
export type DiscountType = 'NONE' | 'FIXED' | 'PERCENT'

export type MercadoPagoItem = {
  id: string
  title: string
  quantity: number
  unit_price: number
  currency_id: 'BRL'
}

export function toCents(value: number) {
  if (!Number.isFinite(value)) return 0
  return Math.round(value * 100)
}

export function fromCents(cents: number) {
  return Math.round(cents) / 100
}

export function normalizeCouponCode(raw: string) {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/\s+/g, '')
    .trim()
}

export function isValidCouponCode(code: string) {
  return /^[A-Z0-9][A-Z0-9_-]{1,31}$/.test(code)
}

export function computeDiscountCents(subtotalCents: number, type: DiscountType, value: number) {
  if (type === 'NONE' || value <= 0 || subtotalCents <= 0) return 0
  if (type === 'PERCENT') {
    const percent = Math.min(value, 100)
    return Math.min(subtotalCents, Math.round((subtotalCents * percent) / 100))
  }
  return Math.min(subtotalCents, toCents(value))
}

/** Comissão sobre o subtotal anunciado, antes de desconto. O desconto sai da loja. */
export function computeCommissionCents(
  subtotalCents: number,
  quantity: number,
  type: CommissionType,
  value: number
) {
  if (value <= 0 || quantity <= 0 || subtotalCents < 0) return 0
  if (type === 'PERCENT') {
    const percent = Math.min(value, 100)
    return Math.round((subtotalCents * percent) / 100)
  }
  return toCents(value) * quantity
}

export function allocateDiscountCents(lineCents: number[], discountCents: number) {
  const subtotal = lineCents.reduce((sum, cents) => sum + cents, 0)
  const target = Math.min(Math.max(0, discountCents), Math.max(0, subtotal))
  if (target === 0 || subtotal === 0) return lineCents.slice()

  const shares = lineCents.map((cents) => Math.min(cents, Math.floor((target * cents) / subtotal)))
  let leftover = target - shares.reduce((sum, cents) => sum + cents, 0)
  for (let index = shares.length - 1; index >= 0 && leftover > 0; index -= 1) {
    const room = lineCents[index] - shares[index]
    const take = Math.min(room, leftover)
    shares[index] += take
    leftover -= take
  }

  return lineCents.map((cents, index) => cents - shares[index])
}

export function buildMercadoPagoItems(input: {
  items: { id: string; title: string; quantity: number; unitPrice: number }[]
  shipping: number
  discount: number
}): MercadoPagoItem[] {
  const lineCents = input.items.map((item) => toCents(item.unitPrice) * item.quantity)
  const adjusted = allocateDiscountCents(lineCents, toCents(input.discount))
  const items: MercadoPagoItem[] = []

  input.items.forEach((item, index) => {
    const cents = adjusted[index] || 0
    if (cents <= 0 || item.quantity <= 0) return

    const title = item.title.slice(0, 120) || 'Produto'
    const unit = Math.floor(cents / item.quantity)
    const remainder = cents - unit * item.quantity
    const fullQty = remainder > 0 ? item.quantity - 1 : item.quantity

    if (unit > 0 && fullQty > 0) {
      items.push({
        id: item.id,
        title,
        quantity: fullQty,
        unit_price: fromCents(unit),
        currency_id: 'BRL',
      })
    }

    if (remainder > 0) {
      items.push({
        id: `${item.id}-ajuste`,
        title,
        quantity: 1,
        unit_price: fromCents(unit + remainder),
        currency_id: 'BRL',
      })
    }
  })

  const shippingCents = toCents(input.shipping)
  if (shippingCents > 0) {
    items.push({
      id: 'frete',
      title: 'Frete',
      quantity: 1,
      unit_price: fromCents(shippingCents),
      currency_id: 'BRL',
    })
  }

  return items
}

export function mercadoPagoTotalCents(items: MercadoPagoItem[]) {
  return items.reduce((sum, item) => sum + toCents(item.unit_price) * item.quantity, 0)
}

export function isCommissionablePayment(order: { paymentStatus?: string | null; status?: string | null }) {
  if (order.status === 'CANCELLED') return false
  const payment = order.paymentStatus
  if (payment === 'cancelled' || payment === 'refunded' || payment === 'failed') return false
  return payment === 'paid' || order.status === 'PAID'
}

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export function couponCustomerMessage(input: {
  code: string
  influencerName: string
  discountType: DiscountType
  discountValue: number
  discountAmount: number | null
}) {
  const who = `Cupom ${input.code} de ${input.influencerName}.`
  const hasDiscount = input.discountType !== 'NONE' && input.discountValue > 0

  if (!hasDiscount) {
    return `${who} O preço não muda — a compra fica vinculada a ${input.influencerName}.`
  }

  if (input.discountAmount == null) {
    if (input.discountType === 'PERCENT') {
      return `${who} Desconto de ${input.discountValue}% no subtotal dos produtos.`
    }
    return `${who} Desconto de ${brl.format(input.discountValue)} no subtotal dos produtos.`
  }

  if (input.discountAmount <= 0) {
    return `${who} O preço não muda — a compra fica vinculada a ${input.influencerName}.`
  }

  const amount = brl.format(input.discountAmount)
  if (input.discountType === 'PERCENT') {
    return `${who} Desconto de ${input.discountValue}% (${amount}).`
  }
  return `${who} Desconto de ${amount}.`
}

export function couponBlockReason(
  coupon: {
    active: boolean
    startsAt: Date | null
    expiresAt: Date | null
    maxUses: number | null
  },
  uses: number,
  now: Date
) {
  if (!coupon.active) return 'Este cupom não está ativo.'
  if (coupon.startsAt && now < new Date(coupon.startsAt)) return 'Este cupom ainda não começou a valer.'
  if (coupon.expiresAt && now > new Date(coupon.expiresAt)) return 'Este cupom expirou.'
  if (coupon.maxUses != null && uses >= coupon.maxUses) return 'Este cupom atingiu o limite de usos.'
  return null
}
