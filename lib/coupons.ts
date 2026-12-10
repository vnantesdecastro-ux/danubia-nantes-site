import { Prisma, type Coupon } from '@prisma/client'
import { prisma } from './prisma'
import {
  couponBlockReason,
  couponCustomerMessage,
  computeCommissionCents,
  computeDiscountCents,
  fromCents,
  isValidCouponCode,
  normalizeCouponCode,
  toCents,
  type CommissionType,
  type DiscountType,
} from './coupon-math'

export class CouponError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'CouponError'
  }
}

type Db = Prisma.TransactionClient | typeof prisma

export function couponUseWhere(couponId: string) {
  return {
    couponId,
    status: { not: 'CANCELLED' as const },
    paymentStatus: { notIn: ['cancelled', 'refunded', 'failed'] },
  }
}

export function commissionableOrderWhere(
  couponId: string,
  createdAt?: { gte?: Date; lte?: Date }
) {
  return {
    couponId,
    paymentStatus: 'paid',
    status: { not: 'CANCELLED' as const },
    ...(createdAt ? { createdAt } : {}),
  }
}

function asCommissionType(value: string): CommissionType {
  return value === 'PERCENT' ? 'PERCENT' : 'FIXED_PER_UNIT'
}

function asDiscountType(value: string): DiscountType {
  if (value === 'FIXED' || value === 'PERCENT') return value
  return 'NONE'
}

export async function countCouponUses(db: Db, couponId: string) {
  return db.order.count({ where: couponUseWhere(couponId) })
}

export type PricedLine = {
  productId: string
  name: string
  quantity: number
  price: number
  subtotal: number
  trackQuantity: boolean
}

function parseCartItems(raw: unknown) {
  if (!Array.isArray(raw) || raw.length === 0) {
    throw new CouponError('Carrinho vazio')
  }

  const merged = new Map<string, number>()
  for (const item of raw) {
    if (!item || typeof item !== 'object') throw new CouponError('Item inválido')
    const record = item as { id?: unknown; quantity?: unknown }
    const id = String(record.id || '').trim()
    const quantity = Number(record.quantity)
    if (!id) throw new CouponError('Produto inválido')
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 999) {
      throw new CouponError('Quantidade inválida')
    }
    merged.set(id, (merged.get(id) || 0) + quantity)
  }

  for (const quantity of merged.values()) {
    if (quantity > 999) throw new CouponError('Quantidade inválida')
  }

  return [...merged.entries()].map(([id, quantity]) => ({ id, quantity }))
}

export async function priceItems(db: Db, rawItems: unknown) {
  const items = parseCartItems(rawItems)
  const products = await db.product.findMany({
    where: { id: { in: items.map((item) => item.id) } },
  })
  const byId = new Map(products.map((product) => [product.id, product]))
  const lines: PricedLine[] = []
  let subtotalCents = 0

  for (const item of items) {
    const product = byId.get(item.id)
    const active = product?.isActive as unknown
    if (!product || active === false || active === 0 || active === '0') {
      throw new CouponError('Um dos produtos não está mais disponível.')
    }
    const tracked = product.trackQuantity as unknown
    const tracksStock = tracked !== false && tracked !== 0 && tracked !== '0'
    if (tracksStock && product.quantity < item.quantity) {
      throw new CouponError(`Estoque insuficiente para ${product.name}.`)
    }
    const unitCents = toCents(product.price)
    const lineCents = unitCents * item.quantity
    subtotalCents += lineCents
    lines.push({
      productId: product.id,
      name: product.name,
      quantity: item.quantity,
      price: fromCents(unitCents),
      subtotal: fromCents(lineCents),
      trackQuantity: tracksStock,
    })
  }

  return { lines, subtotalCents }
}

export async function loadActiveCoupon(db: Db, rawCode: string, now = new Date()) {
  const code = normalizeCouponCode(rawCode)
  if (!code) return null
  if (!isValidCouponCode(code)) {
    throw new CouponError('Código inválido. Use letras e números, sem espaços.')
  }

  const coupon = await db.coupon.findUnique({ where: { code } })
  if (!coupon) throw new CouponError('Cupom não encontrado.')

  const uses = await countCouponUses(db, coupon.id)
  const reason = couponBlockReason(coupon, uses, now)
  if (reason) throw new CouponError(reason)
  return coupon
}

export async function priceOrder(db: Db, rawItems: unknown, rawCode: string, shipping: number) {
  if (typeof shipping !== 'number' || !Number.isFinite(shipping) || shipping < 0) {
    throw new CouponError('Valor de frete inválido')
  }

  const priced = await priceItems(db, rawItems)
  const coupon = rawCode.trim() ? await loadActiveCoupon(db, rawCode) : null
  const discountCents = coupon
    ? computeDiscountCents(priced.subtotalCents, asDiscountType(coupon.discountType), coupon.discountValue)
    : 0
  const quantity = priced.lines.reduce((sum, line) => sum + line.quantity, 0)
  const commissionCents = coupon
    ? computeCommissionCents(
        priced.subtotalCents,
        quantity,
        asCommissionType(coupon.commissionType),
        coupon.commissionValue
      )
    : 0
  const shippingCents = toCents(shipping)
  const totalCents = priced.subtotalCents - discountCents + shippingCents
  if (totalCents <= 0) {
    throw new CouponError('O total do pedido precisa ser maior que zero.')
  }

  return {
    ...priced,
    coupon,
    discountCents,
    commissionCents,
    shippingCents,
    totalCents,
  }
}

export function publicCouponPayload(
  coupon: Coupon,
  extras: { discountAmount: number | null; serverSubtotal: number | null }
) {
  const discountType = asDiscountType(coupon.discountType)
  return {
    valid: true as const,
    code: coupon.code,
    influencerName: coupon.influencerName,
    discountType,
    discountValue: coupon.discountValue,
    discountAmount: extras.discountAmount ?? 0,
    serverSubtotal: extras.serverSubtotal,
    message: couponCustomerMessage({
      code: coupon.code,
      influencerName: coupon.influencerName,
      discountType,
      discountValue: coupon.discountValue,
      discountAmount: extras.discountAmount,
    }),
  }
}

function parseMoney(value: unknown, label: string) {
  const number = typeof value === 'number' ? value : Number(String(value ?? '').replace(',', '.'))
  if (!Number.isFinite(number) || number < 0 || number > 1_000_000) {
    throw new CouponError(`${label} inválido.`)
  }
  return fromCents(toCents(number))
}

function parseOptionalDate(value: unknown, label: string) {
  if (value == null || value === '') return null
  const date = new Date(String(value))
  if (Number.isNaN(date.getTime())) throw new CouponError(`${label} inválida.`)
  return date
}

export function parseCouponWrite(body: unknown) {
  if (!body || typeof body !== 'object') throw new CouponError('Dados inválidos.')
  const input = body as Record<string, unknown>

  const code = normalizeCouponCode(String(input.code || ''))
  if (!isValidCouponCode(code)) {
    throw new CouponError('Código inválido. Use de 2 a 32 letras ou números, sem espaços.')
  }

  const influencerName = String(input.influencerName || '').trim()
  if (influencerName.length < 2 || influencerName.length > 120) {
    throw new CouponError('Informe o nome da influenciadora (até 120 caracteres).')
  }

  const contact = String(input.contact || '').trim()
  if (contact.length > 200) throw new CouponError('Contato muito longo.')

  let commissionType: CommissionType
  if (input.commissionType === 'PERCENT') commissionType = 'PERCENT'
  else if (input.commissionType === 'FIXED_PER_UNIT') commissionType = 'FIXED_PER_UNIT'
  else throw new CouponError('Tipo de comissão inválido.')

  const commissionValue = parseMoney(input.commissionValue, 'Valor da comissão')
  if (commissionType === 'PERCENT' && commissionValue > 100) {
    throw new CouponError('A comissão percentual não pode passar de 100%.')
  }

  let discountType: DiscountType
  if (input.discountType === 'FIXED') discountType = 'FIXED'
  else if (input.discountType === 'PERCENT') discountType = 'PERCENT'
  else if (input.discountType === 'NONE') discountType = 'NONE'
  else throw new CouponError('Tipo de desconto inválido.')

  const discountValue = discountType === 'NONE' ? 0 : parseMoney(input.discountValue, 'Valor do desconto')
  if (discountType === 'PERCENT' && discountValue > 100) {
    throw new CouponError('O desconto percentual não pode passar de 100%.')
  }

  const startsAt = parseOptionalDate(input.startsAt, 'Data de início')
  const expiresAt = parseOptionalDate(input.expiresAt, 'Data de validade')
  if (startsAt && expiresAt && startsAt > expiresAt) {
    throw new CouponError('A data de início é posterior à validade.')
  }

  let maxUses: number | null = null
  if (input.maxUses !== '' && input.maxUses != null) {
    const parsed = Number(input.maxUses)
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 1_000_000) {
      throw new CouponError('Limite de usos inválido.')
    }
    maxUses = parsed
  }

  return {
    code,
    influencerName,
    contact: contact || null,
    commissionType,
    commissionValue,
    discountType,
    discountValue,
    active: input.active !== false && input.active !== 'false' && input.active !== 0 && input.active !== '0',
    startsAt,
    expiresAt,
    maxUses,
  }
}

export function isUniqueConflict(error: unknown) {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: string }).code === 'P2002'
  )
}

export async function quoteCoupon(rawCode: string, rawItems?: unknown) {
  const code = normalizeCouponCode(rawCode)
  if (!code) {
    return { valid: true as const, coupon: null }
  }

  const coupon = await loadActiveCoupon(prisma, code)
  if (!coupon) return { valid: true as const, coupon: null }

  let discountAmount: number | null = null
  let serverSubtotal: number | null = null
  if (Array.isArray(rawItems) && rawItems.length > 0) {
    const priced = await priceItems(prisma, rawItems)
    serverSubtotal = fromCents(priced.subtotalCents)
    discountAmount = fromCents(
      computeDiscountCents(priced.subtotalCents, asDiscountType(coupon.discountType), coupon.discountValue)
    )
  }

  return publicCouponPayload(coupon, { discountAmount, serverSubtotal })
}
