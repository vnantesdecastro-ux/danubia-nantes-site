import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { verifyAuthToken } from '@/lib/jwt'
import { consumePasswordResetToken } from '@/lib/password-reset'
import { tooManyRequests } from '@/lib/rate-limit'
import { resetPasswordSchema, zodMessage } from '@/lib/validators'

export const dynamic = 'force-dynamic'

async function userIdFromToken(token: string) {
  const consumed = await consumePasswordResetToken(token)
  if (consumed) return consumed

  if (token.split('.').length !== 3) return null
  try {
    const payload = await verifyAuthToken(token)
    if (payload.type !== 'password-reset' || !payload.userId) return null
    return payload.userId
  } catch {
    return null
  }
}

export async function POST(request: Request) {
  const limited = tooManyRequests(request, 'reset-password', 8, 60 * 60 * 1000)
  if (limited) return limited

  try {
    const body = await request.json().catch(() => null)
    const parsed = resetPasswordSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: zodMessage(parsed.error) }, { status: 400 })
    }

    const userId = await userIdFromToken(parsed.data.token)
    if (!userId) {
      return NextResponse.json({ error: 'Token inválido ou expirado' }, { status: 400 })
    }

    await prisma.user.update({
      where: { id: userId },
      data: { password: await bcrypt.hash(parsed.data.password, 12) },
    })

    return NextResponse.json({ message: 'Senha redefinida com sucesso' })
  } catch (error) {
    console.error('Error resetting password:', error)
    return NextResponse.json({ error: 'Erro ao redefinir senha' }, { status: 500 })
  }
}
