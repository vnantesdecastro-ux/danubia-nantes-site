import 'server-only'

import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { prisma } from './prisma'
import { AUTH_COOKIE, signAuthToken, verifyAuthToken } from './jwt'

export type PublicUser = {
  id: string
  email: string
  name: string | null
  isAdmin: boolean
  image?: string | null
}

function isAdminFlag(value: unknown) {
  return value === true || value === 1 || value === '1'
}

export function getAdminEmails() {
  return (process.env.ADMIN_EMAIL || '')
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean)
}

export function isAdminEmail(email: string) {
  return getAdminEmails().includes(email.toLowerCase())
}

export function toPublicUser(user: {
  id: string
  email: string
  name?: string | null
  isAdmin?: unknown
  image?: string | null
}): PublicUser {
  const email = user.email.toLowerCase()
  return {
    id: user.id,
    email: user.email,
    name: user.name ?? null,
    image: user.image ?? null,
    isAdmin: isAdminFlag(user.isAdmin) || isAdminEmail(email),
  }
}

export async function signUserToken(user: PublicUser, expiresIn = '30d') {
  return signAuthToken(
    {
      userId: user.id,
      email: user.email,
      isAdmin: user.isAdmin,
    },
    expiresIn
  )
}

export async function setAuthCookie(token: string, maxAge = 60 * 60 * 24 * 7) {
  const cookieStore = await cookies()
  cookieStore.set(AUTH_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge,
    path: '/',
  })
}

export async function clearAuthCookie() {
  const cookieStore = await cookies()
  cookieStore.delete(AUTH_COOKIE)
}

export async function getAuthUser(request?: Request): Promise<PublicUser | null> {
  let token: string | null = null

  if (request) {
    const authHeader = request.headers.get('authorization')
    if (authHeader?.startsWith('Bearer ')) {
      token = authHeader.slice(7)
    }
  }

  if (!token) {
    const cookieStore = await cookies()
    token = cookieStore.get(AUTH_COOKIE)?.value || null
  }

  if (!token) return null

  try {
    const payload = await verifyAuthToken(token)
    if (!payload.userId || payload.type === 'password-reset') return null

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, email: true, name: true, isAdmin: true, image: true },
    })

    if (!user) return null
    return toPublicUser(user)
  } catch {
    return null
  }
}

type AuthSuccess = { user: PublicUser; error: null }
type AuthFailure = { user: null; error: NextResponse }

export async function requireAuth(request: Request): Promise<AuthSuccess | AuthFailure> {
  const user = await getAuthUser(request)
  if (!user) {
    return {
      user: null,
      error: NextResponse.json({ error: 'Não autenticado' }, { status: 401 }),
    }
  }
  return { user, error: null }
}

export async function requireAdmin(request: Request): Promise<AuthSuccess | AuthFailure> {
  const result = await requireAuth(request)
  if (result.error) {
    return result
  }
  if (!result.user.isAdmin) {
    return {
      user: null,
      error: NextResponse.json({ error: 'Não autorizado' }, { status: 403 }),
    }
  }
  return { user: result.user, error: null }
}
