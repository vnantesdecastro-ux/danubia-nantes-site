import fs from 'fs'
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

const require = createRequire(import.meta.url)

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

const isBuildTime = process.env.NEXT_PHASE === 'phase-production-build'

function resolveSqlitePath(raw: string) {
  const withoutProtocol = raw.replace(/^file:/, '')
  const absolute = path.isAbsolute(withoutProtocol)
    ? withoutProtocol
    : path.join(process.cwd(), withoutProtocol)

  if (!process.env.VERCEL) {
    return absolute
  }

  const tmpPath = path.join('/tmp', 'danubia.db')
  try {
    if (fs.existsSync(absolute) && !fs.existsSync(tmpPath)) {
      fs.copyFileSync(absolute, tmpPath)
    }
  } catch (error) {
    console.error('Não foi possível copiar o SQLite para /tmp:', error)
  }
  return tmpPath
}

function createSqliteAdapter(filePath: string) {
  const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3') as typeof import('@prisma/adapter-better-sqlite3')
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
  return new PrismaClient({ adapter, log })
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
