import { NextResponse } from 'next/server'
import { sendEmail } from '@/lib/email'
import { tooManyRequests } from '@/lib/rate-limit'
import { contactSchema, zodMessage } from '@/lib/validators'

export const dynamic = 'force-dynamic'

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export async function POST(request: Request) {
  const limited = tooManyRequests(request, 'contato', 5, 60 * 60 * 1000)
  if (limited) return limited

  try {
    const parsed = contactSchema.safeParse(await request.json().catch(() => null))
    if (!parsed.success) {
      return NextResponse.json({ error: zodMessage(parsed.error) }, { status: 400 })
    }
    const { name, email, message, website } = parsed.data

    if (website) {
      return NextResponse.json({ ok: true })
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
        <p><strong>Nome:</strong> ${escapeHtml(name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Mensagem:</strong></p>
        <p>${escapeHtml(message).replace(/\n/g, '<br/>')}</p>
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
