import { SignJWT, jwtVerify, type JWTPayload } from 'jose'

const DEV_FALLBACK = 'dev-only-jwt-secret'

export type AuthTokenPayload = JWTPayload & {
  userId: string
  email: string
  isAdmin: boolean
  type?: string
}

export function getJwtSecretKey(): Uint8Array {
  const secret =
    process.env.NEXTAUTH_SECRET ||
    process.env.JWT_SECRET ||
    process.env.AUTH_SECRET

  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Defina NEXTAUTH_SECRET ou JWT_SECRET em produção')
    }
    console.warn('NEXTAUTH_SECRET ausente. Usando secret de desenvolvimento.')
    return new TextEncoder().encode(DEV_FALLBACK)
  }

  return new TextEncoder().encode(secret)
}

export async function signAuthToken(
  payload: Pick<AuthTokenPayload, 'userId' | 'email' | 'isAdmin' | 'type'>,
  expiresIn: string
) {
  const claims: JWTPayload = {
    userId: payload.userId,
    email: payload.email,
    isAdmin: payload.isAdmin,
  }
  if (payload.type) claims.type = payload.type

  return new SignJWT(claims)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(getJwtSecretKey())
}

export async function verifyAuthToken(token: string): Promise<AuthTokenPayload> {
  const { payload } = await jwtVerify(token, getJwtSecretKey())
  return payload as AuthTokenPayload
}

export const AUTH_COOKIE = 'auth-token'

export const ADMIN_SESSION_SECONDS = 60 * 60 * 24 * 7
export const CUSTOMER_SESSION_SECONDS = 60 * 60 * 24 * 30

export function sessionExpiresIn(kind: 'admin' | 'customer') {
  return kind === 'admin' ? '7d' : '30d'
}
