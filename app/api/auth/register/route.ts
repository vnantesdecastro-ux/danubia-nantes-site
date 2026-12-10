import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { randomUUID } from 'crypto'
import { prisma } from '@/lib/prisma'
import { tooManyRequests } from '@/lib/rate-limit'
import { registerSchema, zodMessage } from '@/lib/validators'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  const limited = tooManyRequests(request, 'register', 8, 60 * 60 * 1000)
  if (limited) return limited

  try {
    const body = await request.json().catch(() => null)
    const parsed = registerSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: zodMessage(parsed.error) }, { status: 400 })
    }

    const emailLower = parsed.data.email.toLowerCase()
    const existingUser = await prisma.user.findUnique({ where: { email: emailLower } })
    if (existingUser) {
      return NextResponse.json({ error: 'Email já cadastrado' }, { status: 400 })
    }

    const user = await prisma.user.create({
      data: {
        id: randomUUID(),
        email: emailLower,
        password: await bcrypt.hash(parsed.data.password, 12),
        name: parsed.data.name || null,
        phone: parsed.data.phone || null,
        isAdmin: false,
      },
    })

    return NextResponse.json(
      {
        message: 'Cadastro realizado com sucesso',
        user: { id: user.id, email: user.email, name: user.name },
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Error registering user:', error)
    return NextResponse.json({ error: 'Erro ao realizar cadastro' }, { status: 500 })
  }
}
