import { NextResponse } from 'next/server'
import { db } from '@/lib/db-simple'
import { SignJWT } from 'jose'
import { randomUUID } from 'crypto'

export const dynamic = 'force-dynamic'

const SECRET = new TextEncoder().encode(
  process.env.NEXTAUTH_SECRET || process.env.JWT_SECRET || 'default-secret-key-change-in-production'
)

export async function POST(request: Request) {
  try {
    const { email, name, picture, googleId } = await request.json()

    if (!email) {
      return NextResponse.json(
        { error: 'Email é obrigatório' },
        { status: 400 }
      )
    }

    const emailLower = email.toLowerCase()

    // Verificar se usuário já existe
    let user = await db.get('SELECT * FROM users WHERE email = ?', [emailLower])

    if (!user) {
      // Criar novo usuário automaticamente
      const userId = randomUUID()
      await db.run(
        `INSERT INTO users (id, email, name, password, image, "isAdmin", "emailVerified", "createdAt", "updatedAt")
         VALUES (?, ?, ?, NULL, ?, 0, datetime('now'), datetime('now'), datetime('now'))`,
        [userId, emailLower, name || null, picture || null]
      )

      // Buscar o usuário criado
      user = await db.get('SELECT * FROM users WHERE email = ?', [emailLower])
    } else {
      // Atualizar dados do Google se necessário
      await db.run(
        `UPDATE users SET 
          name = COALESCE(?, name),
          image = COALESCE(?, image),
          "emailVerified" = datetime('now'),
          "updatedAt" = datetime('now')
         WHERE email = ?`,
        [name || null, picture || null, emailLower]
      )

      // Buscar usuário atualizado
      user = await db.get('SELECT * FROM users WHERE email = ?', [emailLower])
    }

    if (!user) {
      return NextResponse.json(
        { error: 'Erro ao criar/buscar usuário' },
        { status: 500 }
      )
    }

    // Verificar se é admin (baseado no ADMIN_EMAIL
    const adminEmails = (process.env.ADMIN_EMAIL || '').split(',').map(e => e.trim().toLowerCase())
    const isAdmin = adminEmails.includes(emailLower) || user.isAdmin === 1

    // Criar token JWT
    const token = await new SignJWT({
      userId: user.id,
      email: user.email,
      isAdmin: isAdmin,
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('30d')
      .sign(SECRET)

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        image: user.image,
        isAdmin: isAdmin,
      },
      token,
    })
  } catch (error: any) {
    console.error('Error in Google auth:', error)
    return NextResponse.json(
      { error: 'Erro ao autenticar com Google', details: error.message },
      { status: 500 }
    )
  }
}

