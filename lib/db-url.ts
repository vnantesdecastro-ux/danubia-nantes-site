export function getDatabaseUrl() {
  return (process.env.DATABASE_URL || 'file:./prisma/dev.db').trim()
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

export function searchContains(value: string) {
  if (isPostgresUrl()) {
    return { contains: value, mode: 'insensitive' as const }
  }
  return { contains: value }
}
