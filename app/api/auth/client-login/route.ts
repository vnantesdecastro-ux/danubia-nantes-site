import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { setAuthCookie, signUserToken, toPublicUser } from '@/lib/auth-server'
import { CUSTOMER_SESSION_SECONDS, sessionExpiresIn } from '@/lib/jwt'
import { passwordMatches } from '@/lib/passwords'
import { clientIp, rateLimit, tooManyRequests } from '@/lib/rate-limit'
import { loginSchema, zodMessage } from '@/lib/validators'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  const limited = tooManyRequests(request, 'login', 30, 15 * 60 * 1000)
  if (limited) return limited

  try {
    const body = await request.json().catch(() => null)
    const parsed = loginSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: zodMessage(parsed.error) }, { status: 400 })
    }

    const emailLower = parsed.data.email.toLowerCase()
    const emailLimit = rateLimit(`login-email:${clientIp(request)}:${emailLower}`, 8, 15 * 60 * 1000)
    if (!emailLimit.ok) {
      return NextResponse.json(
        { error: 'Muitas tentativas. Aguarde um pouco e tente de novo.' },
        { status: 429, headers: { 'Retry-After': String(emailLimit.retryAfter) } }
      )
    }

    const user = await prisma.user.findUnique({ where: { email: emailLower } })
    const isValid = await passwordMatches(parsed.data.password, user?.password)
    if (!user || !isValid) {
      return NextResponse.json({ error: 'Email ou senha inválidos' }, { status: 401 })
    }

    const publicUser = toPublicUser(user)
    const token = await signUserToken(publicUser, sessionExpiresIn('customer'))
    await setAuthCookie(token, CUSTOMER_SESSION_SECONDS)

    return NextResponse.json({ user: publicUser })
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json({ error: 'Erro ao fazer login' }, { status: 500 })
  }
}
