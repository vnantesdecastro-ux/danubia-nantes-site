import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sendEmail } from '@/lib/email'
import { getSiteUrl } from '@/lib/format'
import { createPasswordResetToken } from '@/lib/password-reset'
import { tooManyRequests } from '@/lib/rate-limit'
import { forgotPasswordSchema, zodMessage } from '@/lib/validators'
import { STORE_NAME } from '@/lib/brand'

export const dynamic = 'force-dynamic'

const GENERIC = { message: 'Se o email existir, um link de recuperação foi enviado.' }

export async function POST(request: Request) {
  const limited = tooManyRequests(request, 'forgot-password', 5, 60 * 60 * 1000)
  if (limited) return limited

  try {
    const body = await request.json().catch(() => null)
    const parsed = forgotPasswordSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: zodMessage(parsed.error) }, { status: 400 })
    }

    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email.toLowerCase() },
    })

    if (!user) {
      return NextResponse.json(GENERIC)
    }

    const resetToken = await createPasswordResetToken(user.id)
    const resetLink = `${getSiteUrl()}/redefinir-senha?token=${resetToken}`

    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      await sendEmail({
        to: user.email,
        subject: `Recuperação de Senha - ${STORE_NAME}`,
        html: `
          <p>Olá ${escapeHtml(user.name || 'Cliente')},</p>
          <p>Clique para redefinir sua senha (válido por 1 hora, um único uso):</p>
          <p><a href="${escapeHtml(resetLink)}">${escapeHtml(resetLink)}</a></p>
        `,
      })
    } else {
      console.warn('Email não configurado. Recuperação de senha não enviada.')
    }

    return NextResponse.json(GENERIC)
  } catch (error) {
    console.error('Error in forgot-password:', error)
    return NextResponse.json({ error: 'Erro ao processar solicitação' }, { status: 500 })
  }
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}
