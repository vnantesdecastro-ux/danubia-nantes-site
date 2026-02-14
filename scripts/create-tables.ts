import sqlite3 from 'sqlite3'
import path from 'path'
import { randomUUID } from 'crypto'

const dbPath = path.join(process.cwd(), 'prisma', 'dev.db')
const db = new sqlite3.Database(dbPath)

// Função helper para executar queries
const runQuery = (sql: string, params: any[] = []): Promise<void> => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, (err) => {
      if (err) {
        // Ignorar erro se tabela já existe
        if (err.message.includes('already exists')) {
          resolve()
        } else {
          reject(err)
        }
      } else {
        resolve()
      }
    })
  })
}

async function createTables() {
  try {
    console.log('Criando tabelas...')

    // Tabela de produtos
    await runQuery(`
      CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        slug TEXT UNIQUE NOT NULL,
        description TEXT NOT NULL,
        price REAL NOT NULL,
        "comparePrice" REAL,
        sku TEXT UNIQUE,
        barcode TEXT,
        "trackQuantity" INTEGER DEFAULT 1,
        quantity INTEGER DEFAULT 0,
        "isActive" INTEGER DEFAULT 1,
        featured INTEGER DEFAULT 0,
        weight REAL,
        length REAL,
        width REAL,
        height REAL,
        images TEXT,
        "categoryId" TEXT,
        "createdAt" TEXT DEFAULT (datetime('now')),
        "updatedAt" TEXT DEFAULT (datetime('now')),
        FOREIGN KEY("categoryId") REFERENCES categories(id)
      )
    `)

    console.log('✅ Tabela products criada/verificada')

    // Tabela de categorias
    await runQuery(`
      CREATE TABLE IF NOT EXISTS categories (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        slug TEXT UNIQUE NOT NULL,
        description TEXT,
        image TEXT,
        "createdAt" TEXT DEFAULT (datetime('now')),
        "updatedAt" TEXT DEFAULT (datetime('now'))
      )
    `)

    console.log('✅ Tabela categories criada/verificada')

    // Tabela de usuários
    await runQuery(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE,
        name TEXT,
        password TEXT,
        phone TEXT,
        "isAdmin" INTEGER DEFAULT 0,
        "emailVerified" TEXT,
        image TEXT,
        "createdAt" TEXT DEFAULT (datetime('now')),
        "updatedAt" TEXT DEFAULT (datetime('now'))
      )
    `)

    console.log('✅ Tabela users criada/verificada')

    // Tabela de endereços
    await runQuery(`
      CREATE TABLE IF NOT EXISTS addresses (
        id TEXT PRIMARY KEY,
        "userId" TEXT,
        label TEXT,
        street TEXT NOT NULL,
        number TEXT NOT NULL,
        complement TEXT,
        neighborhood TEXT NOT NULL,
        city TEXT NOT NULL,
        state TEXT NOT NULL,
        "zipCode" TEXT NOT NULL,
        "isDefault" INTEGER DEFAULT 0,
        "createdAt" TEXT DEFAULT (datetime('now')),
        "updatedAt" TEXT DEFAULT (datetime('now')),
        FOREIGN KEY("userId") REFERENCES users(id)
      )
    `)

    console.log('✅ Tabela addresses criada/verificada')

    // Tabela de pedidos
    await runQuery(`
      CREATE TABLE IF NOT EXISTS orders (
        id TEXT PRIMARY KEY,
        "orderNumber" TEXT UNIQUE NOT NULL,
        "userId" TEXT,
        "addressId" TEXT NOT NULL,
        status TEXT DEFAULT 'PENDING',
        "paymentMethod" TEXT,
        "paymentStatus" TEXT DEFAULT 'pending',
        "paymentId" TEXT,
        subtotal REAL NOT NULL,
        shipping REAL NOT NULL,
        total REAL NOT NULL,
        "shippingMethod" TEXT,
        "trackingCode" TEXT,
        "createdAt" TEXT DEFAULT (datetime('now')),
        "updatedAt" TEXT DEFAULT (datetime('now')),
        FOREIGN KEY("userId") REFERENCES users(id),
        FOREIGN KEY("addressId") REFERENCES addresses(id)
      )
    `)

    console.log('✅ Tabela orders criada/verificada')

    // Tabela de itens do pedido
    await runQuery(`
      CREATE TABLE IF NOT EXISTS "orderItems" (
        id TEXT PRIMARY KEY,
        "orderId" TEXT NOT NULL,
        "productId" TEXT NOT NULL,
        quantity INTEGER NOT NULL,
        price REAL NOT NULL,
        subtotal REAL NOT NULL,
        "createdAt" TEXT DEFAULT (datetime('now')),
        "updatedAt" TEXT DEFAULT (datetime('now')),
        FOREIGN KEY("orderId") REFERENCES orders(id),
        FOREIGN KEY("productId") REFERENCES products(id)
      )
    `)

    console.log('✅ Tabela orderItems criada/verificada')

    console.log('\n✅ Todas as tabelas foram criadas/verificadas com sucesso!')
    
    db.close()
    process.exit(0)
  } catch (error: any) {
    console.error('❌ Erro ao criar tabelas:', error)
    db.close()
    process.exit(1)
  }
}

createTables()




