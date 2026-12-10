import { NextResponse } from 'next/server'
import { OAuth2Client } from 'google-auth-library'
import { randomUUID } from 'crypto'
import { prisma } from '@/lib/prisma'
import { setAuthCookie, signUserToken, toPublicUser } from '@/lib/auth-server'
import { CUSTOMER_SESSION_SECONDS, sessionExpiresIn } from '@/lib/jwt'
import { tooManyRequests } from '@/lib/rate-limit'
import { googleAuthSchema, zodMessage } from '@/lib/validators'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function POST(request: Request) {
  const limited = tooManyRequests(request, 'google-login', 20, 15 * 60 * 1000)
  if (limited) return limited

  try {
    const body = await request.json().catch(() => null)
    const parsed = googleAuthSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: zodMessage(parsed.error) }, { status: 400 })
    }
    const credential = parsed.data.credential
    const clientId =
      process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ||
      process.env.GOOGLE_CLIENT_ID ||
      ''

    if (!clientId) {
      return NextResponse.json({ error: 'Login Google não configurado' }, { status: 503 })
    }

    const ticket = await new OAuth2Client(clientId).verifyIdToken({
      idToken: credential,
      audience: clientId,
    })
    const payload = ticket.getPayload()

    if (!payload?.email || payload.email_verified === false) {
      return NextResponse.json({ error: 'Token do Google inválido' }, { status: 401 })
    }

    const emailLower = payload.email.toLowerCase()
    let user = await prisma.user.findUnique({ where: { email: emailLower } })

    if (!user) {
      user = await prisma.user.create({
        data: {
          id: randomUUID(),
          email: emailLower,
          name: payload.name || null,
          password: null,
          image: payload.picture || null,
          isAdmin: false,
          emailVerified: new Date(),
        },
      })
    } else {
      user = await prisma.user.update({
        where: { email: emailLower },
        data: {
          name: payload.name || user.name,
          image: payload.picture || user.image,
          emailVerified: new Date(),
        },
      })
    }

    const publicUser = toPublicUser(user)
    const token = await signUserToken(publicUser, publicUser.isAdmin ? '7d' : sessionExpiresIn('customer'))
    await setAuthCookie(token, publicUser.isAdmin ? 60 * 60 * 24 * 7 : CUSTOMER_SESSION_SECONDS)

    return NextResponse.json({ user: publicUser })
  } catch (error: any) {
    console.error('Error in Google auth:', error)
    const message = String(error?.message || '')
    const invalidToken =
      /invalid token|wrong number of segments|token used too (early|late)|invalid signature|audience/i.test(
        message
      )

    return NextResponse.json(
      {
        error: invalidToken ? 'Token do Google inválido' : 'Erro ao autenticar com Google',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined,
      },
      { status: invalidToken ? 401 : 500 }
    )
  }
}
