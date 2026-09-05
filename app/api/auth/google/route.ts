import { NextResponse } from 'next/server'
import { OAuth2Client } from 'google-auth-library'
import { randomUUID } from 'crypto'
import { prisma } from '@/lib/prisma'
import { setAuthCookie, signUserToken, toPublicUser } from '@/lib/auth-server'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function POST(request: Request) {
  try {
    const { credential } = await request.json()
    const clientId =
      process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ||
      process.env.GOOGLE_CLIENT_ID ||
      ''

    if (!credential) {
      return NextResponse.json({ error: 'Token do Google é obrigatório' }, { status: 400 })
    }

    if (!clientId) {
      return NextResponse.json({ error: 'Login Google não configurado' }, { status: 503 })
    }

    const ticket = await new OAuth2Client(clientId).verifyIdToken({
      idToken: credential,
      audience: clientId,
    })
    const payload = ticket.getPayload()

    if (!payload?.email) {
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
    const token = await signUserToken(publicUser, '30d')
    await setAuthCookie(token, 60 * 60 * 24 * 30)

    return NextResponse.json({ user: publicUser, token })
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
