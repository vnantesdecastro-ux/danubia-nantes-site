import { createHmac, timingSafeEqual } from 'crypto'

let warnedMissingSecret = false

export function webhookSecret() {
  return process.env.MERCADOPAGO_WEBHOOK_SECRET?.trim() || ''
}

function signatureParts(header: string) {
  let ts = ''
  let hash = ''
  for (const part of header.split(',')) {
    const separator = part.indexOf('=')
    if (separator === -1) continue
    const key = part.slice(0, separator).trim()
    const value = part.slice(separator + 1).trim()
    if (key === 'ts') ts = value
    if (key === 'v1') hash = value
  }
  return { ts, hash }
}

export function signatureMatches(dataId: string, requestId: string, signatureHeader: string, secret: string) {
  const { ts, hash } = signatureParts(signatureHeader)
  if (!ts || !hash || !dataId || !requestId) return false
  const manifest = `id:${dataId};request-id:${requestId};ts:${ts};`
  const expected = createHmac('sha256', secret).update(manifest).digest('hex')
  const left = Buffer.from(expected)
  const right = Buffer.from(hash)
  if (left.length !== right.length) return false
  return timingSafeEqual(left, right)
}

export function verifyWebhookSignature(request: Request, ids: string[]) {
  const secret = webhookSecret()
  if (!secret) {
    if (!warnedMissingSecret) {
      warnedMissingSecret = true
      console.warn(
        '[mercadopago] MERCADOPAGO_WEBHOOK_SECRET ausente. A assinatura x-signature não foi verificada. O pagamento ainda é consultado na API do Mercado Pago antes de atualizar o pedido. Cadastre o secret do webhook na Vercel.'
      )
    }
    return { ok: true, skipped: true }
  }

  const signature = request.headers.get('x-signature') || ''
  const requestId = request.headers.get('x-request-id') || ''
  const unique = [...new Set(ids.map((id) => id.trim()).filter(Boolean))]
  const candidates = [...new Set(unique.flatMap((id) => [id, id.toLowerCase()]))]
  const ok = candidates.some((id) => signatureMatches(id, requestId, signature, secret))
  return { ok, skipped: false }
}

export function paymentCoversOrder(
  payment: { transaction_amount?: number | null; currency_id?: string | null },
  orderTotal: number
) {
  if (payment.currency_id && payment.currency_id !== 'BRL') return false
  const paid = Number(payment.transaction_amount)
  if (!Number.isFinite(paid) || !Number.isFinite(orderTotal)) return false
  return paid + 0.05 >= orderTotal
}
