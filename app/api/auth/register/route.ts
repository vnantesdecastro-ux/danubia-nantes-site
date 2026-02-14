import { NextResponse } from 'next/server'
import { db } from '@/lib/db-simple'
import bcrypt from 'bcryptjs'
import { randomUUID } from 'crypto'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, password, name, phone } = body

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email e senha são obrigatórios' },
        { status: 400 }
      )
    }

    // Para registro de cliente, qualquer email pode se cadastrar
    // Não precisa verificar ADMIN_EMAIL aqui

    // Verificar se email já existe
    const existingUser = await db.get('SELECT id FROM users WHERE email = ?', [email.toLowerCase()])
    
    if (existingUser) {
      return NextResponse.json(
        { error: 'Email já cadastrado' },
        { status: 400 }
      )
    }

    // Hash da senha
    const hashedPassword = await bcrypt.hash(password, 10)

    // Criar usuário
    const userId = randomUUID()
    await db.run(
      `INSERT INTO users (id, email, name, password, phone, "isAdmin", "createdAt", "updatedAt")
       VALUES (?, ?, ?, ?, ?, 0, datetime('now'), datetime('now'))`,
      [
        userId,
        email.toLowerCase(),
        name || null,
        hashedPassword,
        phone || null,
      ]
    )

    return NextResponse.json(
      {
        message: 'Cadastro realizado com sucesso',
        user: {
          id: userId,
          email: email.toLowerCase(),
          name: name || null,
        },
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
