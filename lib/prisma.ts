import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// Garantir que DATABASE_URL existe
if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = 'file:./prisma/dev.db'
}

// Verificar se estamos em build time
const isBuildTime = process.env.NEXT_PHASE === 'phase-production-build' || 
                    process.env.NODE_ENV === 'production' && !process.env.VERCEL

// Lazy getter - só cria quando acessado (não durante build)
function getPrisma(): PrismaClient {
  if (globalForPrisma.prisma) {
    return globalForPrisma.prisma
  }

  // Durante build, criar um cliente que não tenta conectar
  if (isBuildTime) {
    // Retornar um objeto que não tenta conectar durante build
    return new Proxy({} as PrismaClient, {
      get() {
        throw new Error('Prisma não pode ser usado durante o build. Use dynamic = "force-dynamic" nas rotas.')
      }
    }) as PrismaClient
  }

  const prisma = new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  })

  if (process.env.NODE_ENV !== 'production') {
    globalForPrisma.prisma = prisma
  }

  return prisma
}

// Proxy para lazy initialization - só cria quando realmente usado
export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = getPrisma()
    const value = (client as any)[prop]
    if (typeof value === 'function') {
      return value.bind(client)
    }
    return value
  },
}) as PrismaClient

