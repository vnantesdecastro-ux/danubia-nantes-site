-- Cupons de influenciadora.
-- SQLite (computador): esta migration, ou `npm run db:sync`.
-- Postgres (Vercel): `npm run db:prod` faz prisma db push a partir do schema.
-- Não cria cupom nenhum. A loja cadastra no painel.

-- CreateTable
CREATE TABLE "coupons" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "influencerName" TEXT NOT NULL,
    "contact" TEXT,
    "commissionType" TEXT NOT NULL DEFAULT 'FIXED_PER_UNIT',
    "commissionValue" REAL NOT NULL DEFAULT 5,
    "discountType" TEXT NOT NULL DEFAULT 'NONE',
    "discountValue" REAL NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "startsAt" DATETIME,
    "expiresAt" DATETIME,
    "maxUses" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "commission_payouts" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "couponId" TEXT NOT NULL,
    "amount" REAL NOT NULL,
    "note" TEXT,
    "paidAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "commission_payouts_couponId_fkey" FOREIGN KEY ("couponId") REFERENCES "coupons" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- AlterTable
ALTER TABLE "orders" ADD COLUMN "couponId" TEXT;
ALTER TABLE "orders" ADD COLUMN "couponCode" TEXT;
ALTER TABLE "orders" ADD COLUMN "discountAmount" REAL NOT NULL DEFAULT 0;
ALTER TABLE "orders" ADD COLUMN "commissionAmount" REAL NOT NULL DEFAULT 0;
ALTER TABLE "orders" ADD COLUMN "commissionPaid" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "orders" ADD COLUMN "commissionPaidAt" DATETIME;
ALTER TABLE "orders" ADD COLUMN "commissionPayoutId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "coupons_code_key" ON "coupons"("code");

-- CreateIndex
CREATE INDEX "commission_payouts_couponId_idx" ON "commission_payouts"("couponId");

-- CreateIndex
CREATE INDEX "orders_couponId_idx" ON "orders"("couponId");

-- CreateIndex
CREATE INDEX "orders_commissionPayoutId_idx" ON "orders"("commissionPayoutId");
