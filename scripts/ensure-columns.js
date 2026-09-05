const sqlite3 = require('sqlite3')
const path = require('path')

const dbPath = path.join(process.cwd(), 'prisma', 'dev.db')
const db = new sqlite3.Database(dbPath)

const run = (sql) =>
  new Promise((resolve) => {
    db.run(sql, (err) => {
      if (err && !String(err.message).includes('duplicate column')) {
        console.warn(err.message)
      }
      resolve()
    })
  })

async function main() {
  console.log('Sincronizando colunas do SQLite...')

  await run('ALTER TABLE orders ADD COLUMN "paymentId" TEXT')
  await run('ALTER TABLE orders ADD COLUMN "customerName" TEXT')
  await run('ALTER TABLE orders ADD COLUMN "customerEmail" TEXT')
  await run('ALTER TABLE orders ADD COLUMN "customerPhone" TEXT')
  await run('ALTER TABLE orders ADD COLUMN notes TEXT')
  await run('ALTER TABLE addresses ADD COLUMN name TEXT')
  await run('ALTER TABLE addresses ADD COLUMN email TEXT')
  await run('ALTER TABLE addresses ADD COLUMN phone TEXT')
  await run('ALTER TABLE "orderItems" ADD COLUMN "updatedAt" TEXT')
  await run('UPDATE "orderItems" SET "updatedAt" = datetime(\'now\') WHERE "updatedAt" IS NULL')

  console.log('Colunas verificadas.')
  db.close()
}

main()
