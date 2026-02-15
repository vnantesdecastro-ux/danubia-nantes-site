import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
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
    let user = await prisma.user.findUnique({
      where: { email: emailLower },
    })

    if (!user) {
      // Criar novo usuário automaticamente
      user = await prisma.user.create({
        data: {
          id: randomUUID(),
          email: emailLower,
          name: name || null,
          password: null,
          image: picture || null,
          isAdmin: false,
          emailVerified: new Date(),
        },
      })
    } else {
      // Atualizar dados do Google se necessário
      user = await prisma.user.update({
        where: { email: emailLower },
        data: {
          name: name || user.name,
          image: picture || user.image,
          emailVerified: new Date(),
        },
      })
    }

    if (!user) {
      return NextResponse.json(
        { error: 'Erro ao criar/buscar usuário' },
        { status: 500 }
      )
    }

    // Verificar se é admin (baseado no ADMIN_EMAIL
    const adminEmails = (process.env.ADMIN_EMAIL || '').split(',').map(e => e.trim().toLowerCase())
    const isAdmin = adminEmails.includes(emailLower) || user.isAdmin === true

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
    console.error('Error stack:', error.stack)
    console.error('Error name:', error.name)
    
    // Retornar mais detalhes em desenvolvimento
    const errorDetails = process.env.NODE_ENV === 'development' 
      ? { message: error.message, stack: error.stack, name: error.name }
      : { message: error.message }
    
    return NextResponse.json(
      { 
        error: 'Erro ao autenticar com Google', 
        details: errorDetails 
      },
      { status: 500 }
    )
  }
}

