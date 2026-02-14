import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  try {
    const { email, password, name } = await request.json()

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email e senha são obrigatórios' },
        { status: 400 }
      )
    }

    // Verificar se já existe
    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    })

    const hashedPassword = await bcrypt.hash(password, 12)

    if (existingUser) {
      // Atualizar usuário existente
      const updatedUser = await prisma.user.update({
        where: { email: email.toLowerCase() },
        data: {
          password: hashedPassword,
          isAdmin: true,
          name: name || existingUser.name,
        },
      })

      return NextResponse.json({
        message: 'Usuário atualizado para admin',
        user: {
          id: updatedUser.id,
          email: updatedUser.email,
          isAdmin: updatedUser.isAdmin,
        },
      })
    } else {
      // Criar novo usuário
      const user = await prisma.user.create({
        data: {
          email: email.toLowerCase(),
          password: hashedPassword,
          name: name || 'Admin',
          isAdmin: true,
        },
      })

      return NextResponse.json({
        message: 'Usuário admin criado com sucesso',
        user: {
          id: user.id,
          email: user.email,
          isAdmin: user.isAdmin,
        },
      }, { status: 201 })
    }
  } catch (error: any) {
    console.error('Error creating admin:', error)
    return NextResponse.json(
      { error: 'Erro ao criar usuário admin', details: error.message },
      { status: 500 }
    )
  }
}




