import { createHash, randomBytes } from 'crypto'
import { prisma } from './prisma'

const PREFIX = 'reset:'

function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex')
}

export async function createPasswordResetToken(userId: string) {
  const raw = randomBytes(32).toString('hex')
  const expires = new Date(Date.now() + 60 * 60 * 1000)
  await prisma.verificationToken.deleteMany({ where: { identifier: `${PREFIX}${userId}` } })
  await prisma.verificationToken.create({
    data: {
      identifier: `${PREFIX}${userId}`,
      token: hashToken(raw),
      expires,
    },
  })
  return raw
}

export async function peekPasswordResetToken(raw: string) {
  if (!/^[a-f0-9]{64}$/i.test(raw)) return false
  const row = await prisma.verificationToken.findUnique({ where: { token: hashToken(raw) } })
  if (!row?.identifier.startsWith(PREFIX)) return false
  return row.expires.getTime() > Date.now()
}

export async function consumePasswordResetToken(raw: string) {
  if (!/^[a-f0-9]{64}$/i.test(raw)) return null
  const token = hashToken(raw)
  const row = await prisma.verificationToken.findUnique({ where: { token } })
  if (!row?.identifier.startsWith(PREFIX) || row.expires.getTime() <= Date.now()) return null
  const removed = await prisma.verificationToken.deleteMany({ where: { token } })
  if (removed.count !== 1) return null
  return row.identifier.slice(PREFIX.length)
}
