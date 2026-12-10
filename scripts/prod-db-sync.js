const path = require('path')
const { spawnSync } = require('child_process')

try {
  require('dotenv').config()
} catch {
  // ignore
}

const url = (process.env.DATABASE_URL || '').trim()
const onVercel = Boolean(process.env.VERCEL)
const isPostgres = /^(postgres|postgresql):/i.test(url)

if (onVercel && !isPostgres) {
  console.error(`
[prisma] Na Vercel, DATABASE_URL precisa ser um Postgres (Neon).
Hoje o valor não começa com postgresql://.

1. Vercel → Storage → Create Database → Neon
2. Settings → Environment Variables → DATABASE_URL = a URL do Neon
3. Dispare um novo deploy

SQLite em arquivo não guarda produtos, pedidos nem contas na Vercel.
`)
  process.exit(1)
}

if (onVercel && process.env.VERCEL_ENV !== 'production') {
  console.log('[prisma] prod-db-sync ignorado (deploy de preview)')
  process.exit(0)
}

if (!isPostgres) {
  console.log('[prisma] prod-db-sync ignorado (DATABASE_URL não é Postgres)')
  process.exit(0)
}

const prismaBin = path.join(__dirname, '..', 'node_modules', '.bin', 'prisma')
const result = spawnSync(prismaBin, ['db', 'push'], {
  stdio: 'inherit',
  shell: true,
})

process.exit(result.status ?? 1)
