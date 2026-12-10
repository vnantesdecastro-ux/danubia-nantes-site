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

  await run(`CREATE TABLE IF NOT EXISTS "coupons" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "influencerName" TEXT NOT NULL,
    "contact" TEXT,
    "commissionType" TEXT NOT NULL DEFAULT 'FIXED_PER_UNIT',
    "commissionValue" REAL NOT NULL DEFAULT 5,
    "discountType" TEXT NOT NULL DEFAULT 'NONE',
    "discountValue" REAL NOT NULL DEFAULT 0,
    "active" INTEGER NOT NULL DEFAULT 1,
    "startsAt" DATETIME,
    "expiresAt" DATETIME,
    "maxUses" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`)
  await run('CREATE UNIQUE INDEX IF NOT EXISTS "coupons_code_key" ON "coupons"("code")')

  await run(`CREATE TABLE IF NOT EXISTS "commission_payouts" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "couponId" TEXT NOT NULL,
    "amount" REAL NOT NULL,
    "note" TEXT,
    "paidAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "commission_payouts_couponId_fkey" FOREIGN KEY ("couponId") REFERENCES "coupons" ("id") ON DELETE CASCADE ON UPDATE CASCADE
  )`)
  await run('CREATE INDEX IF NOT EXISTS "commission_payouts_couponId_idx" ON "commission_payouts"("couponId")')

  await run('ALTER TABLE orders ADD COLUMN "couponId" TEXT')
  await run('ALTER TABLE orders ADD COLUMN "couponCode" TEXT')
  await run('ALTER TABLE orders ADD COLUMN "discountAmount" REAL NOT NULL DEFAULT 0')
  await run('ALTER TABLE orders ADD COLUMN "commissionAmount" REAL NOT NULL DEFAULT 0')
  await run('ALTER TABLE orders ADD COLUMN "commissionPaid" INTEGER NOT NULL DEFAULT 0')
  await run('ALTER TABLE orders ADD COLUMN "commissionPaidAt" DATETIME')
  await run('ALTER TABLE orders ADD COLUMN "commissionPayoutId" TEXT')
  await run('CREATE INDEX IF NOT EXISTS "orders_couponId_idx" ON "orders"("couponId")')
  await run('CREATE INDEX IF NOT EXISTS "orders_commissionPayoutId_idx" ON "orders"("commissionPayoutId")')

  console.log('Colunas verificadas.')
  db.close()
}

main()
