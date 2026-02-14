import { NextResponse } from 'next/server'
import { jwtVerify } from 'jose'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db-simple'

export const dynamic = 'force-dynamic'

const SECRET = new TextEncoder().encode(
  process.env.NEXTAUTH_SECRET || process.env.JWT_SECRET || 'default-secret-key-change-in-production'
)

export async function POST(request: Request) {
  try {
    const { token, password } = await request.json()

    if (!token || !password) {
      return NextResponse.json(
        { error: 'Token e senha são obrigatórios' },
        { status: 400 }
      )
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'A senha deve ter pelo menos 6 caracteres' },
        { status: 400 }
      )
    }

    // Verificar token
    let payload: any
    try {
      const verified = await jwtVerify(token, SECRET)
      payload = verified.payload

      // Verificar se é um token de reset de senha
      if (payload.type !== 'password-reset') {
        return NextResponse.json(
          { error: 'Token inválido' },
          { status: 400 }
        )
      }
    } catch (error) {
      return NextResponse.json(
        { error: 'Token inválido ou expirado' },
        { status: 400 }
      )
    }

    // Buscar usuário
    const user = await db.get('SELECT * FROM users WHERE id = ?', [payload.userId])

    if (!user) {
      return NextResponse.json(
        { error: 'Usuário não encontrado' },
        { status: 404 }
      )
    }

    // Hash da nova senha
    const hashedPassword = await bcrypt.hash(password, 10)

    // Atualizar senha
    const result = await db.run(
      'UPDATE users SET password = ?, updatedAt = datetime("now") WHERE id = ?',
      [hashedPassword, payload.userId]
    )

    console.log('Senha atualizada para usuário:', payload.userId, 'Linhas afetadas:', result.changes)

    // Verificar se a atualização funcionou
    const updatedUser = await db.get('SELECT * FROM users WHERE id = ?', [payload.userId])
    if (updatedUser) {
      // Testar se a senha foi atualizada corretamente
      const testMatch = await bcrypt.compare(password, updatedUser.password)
      console.log('Teste de senha após atualização:', testMatch ? 'OK' : 'FALHOU')
    }

    return NextResponse.json({
      message: 'Senha redefinida com sucesso',
    })
  } catch (error: any) {
    console.error('Error resetting password:', error)
    return NextResponse.json(
      { error: 'Erro ao redefinir senha', details: error.message },
      { status: 500 }
    )
  }
}

