type Bucket = { count: number; resetAt: number }

const buckets = new Map<string, Bucket>()

function prune(now: number) {
  if (buckets.size < 4000) return
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key)
  }
}

export function clientIp(request: Request) {
  const forwarded = request.headers.get('x-forwarded-for')
  const ip = forwarded?.split(',')[0]?.trim()
  return ip || 'local'
}

export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now()
  prune(now)
  const current = buckets.get(key)
  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return { ok: true, retryAfter: 0 }
  }
  if (current.count >= limit) {
    return { ok: false, retryAfter: Math.max(1, Math.ceil((current.resetAt - now) / 1000)) }
  }
  current.count += 1
  return { ok: true, retryAfter: 0 }
}

export function tooManyRequests(request: Request, bucket: string, limit: number, windowMs: number) {
  const result = rateLimit(`${bucket}:${clientIp(request)}`, limit, windowMs)
  if (result.ok) return null
  return Response.json(
    { error: 'Muitas tentativas. Aguarde um pouco e tente de novo.' },
    {
      status: 429,
      headers: { 'Retry-After': String(result.retryAfter) },
    }
  )
}
