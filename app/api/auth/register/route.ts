import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { randomUUID } from 'crypto'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  try {
    const { email, password, name, phone } = await request.json()

    if (!email || !password) {
      return NextResponse.json({ error: 'Email e senha são obrigatórios' }, { status: 400 })
    }

    if (String(password).length < 6) {
      return NextResponse.json({ error: 'A senha deve ter pelo menos 6 caracteres' }, { status: 400 })
    }

    const emailLower = email.toLowerCase()
    const existingUser = await prisma.user.findUnique({ where: { email: emailLower } })
    if (existingUser) {
      return NextResponse.json({ error: 'Email já cadastrado' }, { status: 400 })
    }

    const user = await prisma.user.create({
      data: {
        id: randomUUID(),
        email: emailLower,
        password: await bcrypt.hash(password, 12),
        name: name || null,
        phone: phone || null,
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
  } catch (error: any) {
    console.error('Error registering user:', error)
    return NextResponse.json(
      { error: 'Erro ao realizar cadastro', details: error.message },
      { status: 500 }
    )
  }
}
