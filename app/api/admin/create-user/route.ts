import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/auth-server'
import { adminUserSchema, zodMessage } from '@/lib/validators'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  try {
    const { error } = await requireAdmin(request)
    if (error) return error

    const parsed = adminUserSchema.safeParse(await request.json().catch(() => null))
    if (!parsed.success) {
      return NextResponse.json({ error: zodMessage(parsed.error) }, { status: 400 })
    }
    const { email, password, name } = parsed.data

    const emailLower = email.toLowerCase()
    const hashedPassword = await bcrypt.hash(password, 12)
    const existingUser = await prisma.user.findUnique({ where: { email: emailLower } })

    const user = existingUser
      ? await prisma.user.update({
          where: { email: emailLower },
          data: { password: hashedPassword, isAdmin: true, name: name || existingUser.name },
        })
      : await prisma.user.create({
          data: {
            email: emailLower,
            password: hashedPassword,
            name: name || 'Admin',
            isAdmin: true,
          },
        })

    return NextResponse.json({
      message: existingUser ? 'Usuário atualizado para admin' : 'Usuário admin criado com sucesso',
      user: { id: user.id, email: user.email, isAdmin: user.isAdmin },
    }, { status: existingUser ? 200 : 201 })
  } catch (error: any) {
    console.error('Error creating admin:', error)
    return NextResponse.json({ error: 'Erro ao criar usuário admin' }, { status: 500 })
  }
}
