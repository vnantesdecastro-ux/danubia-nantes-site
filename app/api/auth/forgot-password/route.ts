import { NextResponse } from 'next/server'
import { db } from '@/lib/db-simple'
import { SignJWT } from 'jose'
import { sendEmail } from '@/lib/email'

export const dynamic = 'force-dynamic'

const SECRET = new TextEncoder().encode(
  process.env.NEXTAUTH_SECRET || process.env.JWT_SECRET || 'default-secret-key-change-in-production'
)

export async function POST(request: Request) {
  try {
    const { email } = await request.json()

    if (!email) {
      return NextResponse.json(
        { error: 'Email é obrigatório' },
        { status: 400 }
      )
    }

    // Buscar usuário
    const user = await db.get('SELECT * FROM users WHERE email = ?', [email.toLowerCase()])

    // Por segurança, sempre retornar sucesso mesmo se o email não existir
    // Isso evita que alguém descubra quais emails estão cadastrados
    if (!user) {
      return NextResponse.json({
        message: 'Se o email existir, um link de recuperação foi enviado.',
      })
    }

    // Gerar token de reset (válido por 1 hora)
    const resetToken = await new SignJWT({
      userId: user.id,
      email: user.email,
      type: 'password-reset',
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('1h')
      .sign(SECRET)

    // Salvar token no banco (opcional - para invalidar tokens usados)
    // Por enquanto, vamos usar apenas o JWT com expiração

    // Criar link de reset
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXTAUTH_URL || 'http://localhost:3000'
    const resetLink = `${baseUrl}/redefinir-senha?token=${resetToken}`

    // Enviar email
    const emailHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
            .button { display: inline-block; background: #f59e0b; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; margin-top: 20px; color: #6b7280; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔐 Recuperação de Senha</h1>
            </div>
            <div class="content">
              <p>Olá ${user.name || 'Cliente'},</p>
              <p>Recebemos uma solicitação para redefinir a senha da sua conta.</p>
              <p>Clique no botão abaixo para criar uma nova senha:</p>
              <div style="text-align: center;">
                <a href="${resetLink}" class="button">Redefinir Senha</a>
              </div>
              <p>Ou copie e cole este link no seu navegador:</p>
              <p style="word-break: break-all; color: #6b7280; font-size: 12px;">${resetLink}</p>
              <p><strong>Este link expira em 1 hora.</strong></p>
              <p>Se você não solicitou esta recuperação, ignore este email.</p>
              <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;">
              <p class="footer">
                Danúbia Nantes Personalizados<br>
                Este é um email automático, por favor não responda.
              </p>
            </div>
          </div>
        </body>
      </html>
    `

    // Verificar se email está configurado antes de tentar enviar
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.log('\n⚠️ ==========================================')
      console.log('⚠️ EMAIL NÃO CONFIGURADO!')
      console.log('⚠️ ==========================================')
      console.log(`📧 Email solicitado: ${user.email}`)
      console.log(`🔗 Link de recuperação:`)
      console.log(`   ${resetLink}`)
      console.log(`\n⚠️ IMPORTANTE: Copie este link e envie manualmente para o usuário!`)
      console.log(`⚠️ O link expira em 1 hora.`)
      console.log(`⚠️ ==========================================\n`)
    } else {
      try {
        const emailResult = await sendEmail({
          to: user.email,
          subject: '🔐 Recuperação de Senha - Danúbia Nantes Personalizados',
          html: emailHtml,
        })

        if (emailResult.success) {
          console.log(`✅ Email de recuperação enviado para: ${user.email}`)
        } else {
          console.log(`\n⚠️ Erro ao enviar email. Link de recuperação:`)
          console.log(`   ${resetLink}`)
          console.log(`   (Copie este link e envie manualmente para o usuário)\n`)
        }
      } catch (emailError: any) {
        console.error('❌ Erro ao enviar email:', emailError)
        console.log(`\n⚠️ Link de recuperação gerado:`)
        console.log(`   ${resetLink}`)
        console.log(`   (Copie este link e envie manualmente para o usuário)\n`)
      }
    }

    return NextResponse.json({
      message: 'Se o email existir, um link de recuperação foi enviado.',
    })
  } catch (error: any) {
    console.error('Error in forgot-password:', error)
    return NextResponse.json(
      { error: 'Erro ao processar solicitação' },
      { status: 500 }
    )
  }
}

