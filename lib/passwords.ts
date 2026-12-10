import bcrypt from 'bcryptjs'

let dummyHash: string | null = null

async function dummyPasswordHash() {
  if (!dummyHash) {
    dummyHash = await bcrypt.hash('invalid-password-timing', 12)
  }
  return dummyHash
}

export async function passwordMatches(password: string, hash: string | null | undefined) {
  const stored = hash && hash.startsWith('$2') ? hash : await dummyPasswordHash()
  try {
    const ok = await bcrypt.compare(password, stored)
    return Boolean(hash && hash.startsWith('$2') && ok)
  } catch {
    return false
  }
}
