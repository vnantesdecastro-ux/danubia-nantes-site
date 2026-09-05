import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { verifyAuthToken } from '@/lib/jwt'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  try {
    const { token, password } = await request.json()

    if (!token || !password) {
      return NextResponse.json({ error: 'Token e senha são obrigatórios' }, { status: 400 })
    }

    if (password.length < 6) {
      return NextResponse.json({ error: 'A senha deve ter pelo menos 6 caracteres' }, { status: 400 })
    }

    let payload
    try {
      payload = await verifyAuthToken(token)
      if (payload.type !== 'password-reset') {
        return NextResponse.json({ error: 'Token inválido' }, { status: 400 })
      }
    } catch {
      return NextResponse.json({ error: 'Token inválido ou expirado' }, { status: 400 })
    }

    await prisma.user.update({
      where: { id: payload.userId },
      data: { password: await bcrypt.hash(password, 12) },
    })

    return NextResponse.json({ message: 'Senha redefinida com sucesso' })
  } catch (error: any) {
    console.error('Error resetting password:', error)
    return NextResponse.json(
      { error: 'Erro ao redefinir senha', details: error.message },
      { status: 500 }
    )
  }
}
