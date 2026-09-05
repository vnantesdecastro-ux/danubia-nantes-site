import path from 'path'
import { createRequire } from 'module'
import { Pool } from 'pg'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import {
  getDatabaseUrl,
  isAccelerateUrl,
  isPostgresUrl,
} from './db-url'

const nodeRequire = createRequire(import.meta.url)

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

const isBuildTime = process.env.NEXT_PHASE === 'phase-production-build'

function resolveSqlitePath(raw: string) {
  const withoutProtocol = raw.replace(/^file:/, '')
  return path.isAbsolute(withoutProtocol)
    ? withoutProtocol
    : path.join(process.cwd(), withoutProtocol)
}

function createSqliteAdapter(filePath: string) {
  const spec = ['@prisma', 'adapter-better-sqlite3'].join('/')
  const { PrismaBetterSqlite3 } = nodeRequire(spec) as {
    PrismaBetterSqlite3: new (config: { url: string }) => object
  }
  return new PrismaBetterSqlite3({ url: filePath })
}

function createPrismaClient() {
  const url = getDatabaseUrl()
  const log: Array<'error' | 'warn'> =
    process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error']

  if (isAccelerateUrl(url)) {
    return new PrismaClient({ accelerateUrl: url, log })
  }

  if (isPostgresUrl(url)) {
    const adapter = new PrismaPg(
      new Pool({
        connectionString: url,
        max: 1,
      })
    )
    return new PrismaClient({ adapter, log })
  }

  if (process.env.VERCEL) {
    throw new Error(
      'Na Vercel use um DATABASE_URL postgresql:// (Supabase). SQLite não é suportado no deploy.'
    )
  }

  const adapter = createSqliteAdapter(resolveSqlitePath(url))
  return new PrismaClient({ adapter: adapter as never, log })
}

function getPrisma(): PrismaClient {
  if (globalForPrisma.prisma) {
    return globalForPrisma.prisma
  }

  if (isBuildTime) {
    return new Proxy({} as PrismaClient, {
      get() {
        throw new Error('Prisma não pode ser usado durante o build.')
      },
    }) as PrismaClient
  }

  const prisma = createPrismaClient()
  globalForPrisma.prisma = prisma
  return prisma
}

export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = getPrisma()
    const value = (client as never as Record<string | symbol, unknown>)[prop]
    if (typeof value === 'function') {
      return value.bind(client)
    }
    return value
  },
}) as PrismaClient
