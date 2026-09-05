export function getDatabaseUrl() {
  return (process.env.DATABASE_URL || 'file:./prisma/dev.db')
    .trim()
    .replace(/^['"]+|['"]+$/g, '')
}

export function isPostgresUrl(url = getDatabaseUrl()) {
  return /^(postgres|postgresql|prisma\+postgres):/i.test(url)
}

export function isAccelerateUrl(url = getDatabaseUrl()) {
  return url.startsWith('prisma://') || url.startsWith('prisma+postgres://')
}

export function isSqliteFileUrl(url = getDatabaseUrl()) {
  return url.startsWith('file:') || (!url.includes('://') && url.length > 0 && !isPostgresUrl(url) && !isAccelerateUrl(url))
}

export function getPostgresPoolConfig(raw = getDatabaseUrl()) {
  const normalized = raw.replace(/^postgresql:/i, 'http:').replace(/^postgres:/i, 'http:')
  const parsed = new URL(normalized)
  const host = decodeURIComponent(parsed.hostname)
  let port = Number(parsed.port || 5432)

  // Prisma + pooler em modo transação (6543) costuma falhar no Supabase.
  // Sessão na 5432 é o que o adapter-pg consegue usar.
  if (host.includes('pooler.supabase.com') && port === 6543) {
    port = 5432
  }

  const useSsl =
    Boolean(process.env.VERCEL) ||
    host.includes('supabase.co') ||
    host.includes('supabase.com') ||
    parsed.searchParams.get('sslmode') === 'require'

  return {
    host,
    port,
    user: decodeURIComponent(parsed.username),
    password: decodeURIComponent(parsed.password),
    database: decodeURIComponent((parsed.pathname.replace(/^\//, '') || 'postgres').split('/')[0] || 'postgres'),
    max: 1,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 10_000,
    ssl: useSsl ? { rejectUnauthorized: false } : undefined,
  }
}

export function searchContains(value: string) {
  if (isPostgresUrl()) {
    return { contains: value, mode: 'insensitive' as const }
  }
  return { contains: value }
}
