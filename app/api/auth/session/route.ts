import { NextResponse } from 'next/server'
import { getAuthUser, setAuthCookie, signUserToken, toPublicUser } from '@/lib/auth-server'
import { CUSTOMER_SESSION_SECONDS, sessionExpiresIn } from '@/lib/jwt'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  const user = await getAuthUser(request)
  if (!user) {
    return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  }

  const token = await signUserToken(user, user.isAdmin ? '7d' : sessionExpiresIn('customer'))
  await setAuthCookie(token, user.isAdmin ? 60 * 60 * 24 * 7 : CUSTOMER_SESSION_SECONDS)
  return NextResponse.json({ user: toPublicUser(user) })
}
