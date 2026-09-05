import { NextResponse } from 'next/server'
import { sendEmail } from '@/lib/email'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  try {
    const { name, email, message, website } = await request.json()

    if (website) {
      return NextResponse.json({ ok: true })
    }

    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return NextResponse.json({ error: 'Preencha nome, e-mail e mensagem' }, { status: 400 })
    }

    const to = process.env.ADMIN_EMAIL || process.env.EMAIL_USER
    if (!to) {
      return NextResponse.json(
        { error: 'Formulário de contato ainda não está configurado' },
        { status: 503 }
      )
    }

    const result = await sendEmail({
      to,
      subject: `Contato do site — ${name}`,
      html: `
        <p><strong>Nome:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Mensagem:</strong></p>
        <p>${String(message).replace(/</g, '&lt;').replace(/\n/g, '<br/>')}</p>
      `,
    })

    if (!result.success) {
      return NextResponse.json({ error: 'Não foi possível enviar o e-mail' }, { status: 500 })
    }

    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Erro ao enviar mensagem' }, { status: 500 })
  }
}
