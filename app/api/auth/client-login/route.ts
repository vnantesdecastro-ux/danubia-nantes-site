import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { setAuthCookie, signUserToken, toPublicUser } from '@/lib/auth-server'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json({ error: 'Email e senha são obrigatórios' }, { status: 400 })
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    })

    if (!user?.password) {
      return NextResponse.json({ error: 'Email ou senha inválidos' }, { status: 401 })
    }

    const isValid = await bcrypt.compare(password, user.password)
    if (!isValid) {
      return NextResponse.json({ error: 'Email ou senha inválidos' }, { status: 401 })
    }

    const publicUser = toPublicUser(user)
    const token = await signUserToken(publicUser, '30d')
    await setAuthCookie(token, 60 * 60 * 24 * 30)

    return NextResponse.json({ user: publicUser, token })
  } catch (error: any) {
    console.error('Login error:', error)
    return NextResponse.json(
      { error: 'Erro ao fazer login', details: error.message },
      { status: 500 }
    )
  }
}
