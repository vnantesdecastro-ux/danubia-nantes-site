import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { signAuthToken } from '@/lib/jwt'
import { sendEmail } from '@/lib/email'
import { getSiteUrl } from '@/lib/format'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  try {
    const { email } = await request.json()
    if (!email) {
      return NextResponse.json({ error: 'Email é obrigatório' }, { status: 400 })
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    })

    if (!user) {
      return NextResponse.json({
        message: 'Se o email existir, um link de recuperação foi enviado.',
      })
    }

    const resetToken = await signAuthToken(
      {
        userId: user.id,
        email: user.email,
        isAdmin: false,
        type: 'password-reset',
      },
      '1h'
    )

    const resetLink = `${getSiteUrl()}/redefinir-senha?token=${resetToken}`

    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      await sendEmail({
        to: user.email,
        subject: 'Recuperação de Senha - Danúbia Nantes Personalizados',
        html: `
          <p>Olá ${user.name || 'Cliente'},</p>
          <p>Clique para redefinir sua senha (válido por 1 hora):</p>
          <p><a href="${resetLink}">${resetLink}</a></p>
        `,
      })
    } else {
      console.warn('Email não configurado. Link de recuperação gerado para', user.email)
    }

    return NextResponse.json({
      message: 'Se o email existir, um link de recuperação foi enviado.',
    })
  } catch (error) {
    console.error('Error in forgot-password:', error)
    return NextResponse.json({ error: 'Erro ao processar solicitação' }, { status: 500 })
  }
}
