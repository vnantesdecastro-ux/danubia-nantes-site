import { NextResponse } from 'next/server'
import { db } from '@/lib/db-simple'
import bcrypt from 'bcryptjs'
import { SignJWT } from 'jose'

export const dynamic = 'force-dynamic'

const SECRET = new TextEncoder().encode(
  process.env.NEXTAUTH_SECRET || process.env.JWT_SECRET || 'default-secret-key-change-in-production'
)

export async function POST(request: Request) {
  try {
    let email, password
    
    try {
      const body = await request.json()
      email = body.email
      password = body.password
    } catch (parseError) {
      return NextResponse.json(
        { error: 'Formato de dados inválido' },
        { status: 400 }
      )
    }

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email e senha são obrigatórios' },
        { status: 400 }
      )
    }

    // Para login de cliente, qualquer email cadastrado pode fazer login
    // Não precisa verificar ADMIN_EMAIL aqui

    // Buscar usuário
    const emailLower = email.toLowerCase()
    const user = await db.get('SELECT * FROM users WHERE email = ?', [emailLower])

    if (!user || !user.password) {
      return NextResponse.json(
        { error: 'Email ou senha inválidos' },
        { status: 401 }
      )
    }

    // Verificar senha
    console.log('Tentando fazer login para:', emailLower)
    console.log('Senha do banco existe?', !!user.password)
    const isValid = await bcrypt.compare(password, user.password)
    console.log('Senha válida?', isValid)
    
    if (!isValid) {
      console.log('Login falhou: senha inválida')
      return NextResponse.json(
        { error: 'Email ou senha inválidos' },
        { status: 401 }
      )
    }

    // Criar token JWT
    const token = await new SignJWT({
      userId: user.id,
      email: user.email,
      isAdmin: user.isAdmin === 1,
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('30d') // 30 dias para clientes
      .sign(SECRET)

    // Retornar resposta (o cliente vai guardar o token)
    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        isAdmin: user.isAdmin === 1,
      },
      token,
    })
  } catch (error: any) {
    console.error('Login error:', error)
    return NextResponse.json(
      { error: 'Erro ao fazer login', details: error.message },
      { status: 500 }
    )
  }
}




