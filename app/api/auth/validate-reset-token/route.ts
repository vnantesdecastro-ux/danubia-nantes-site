import { NextResponse } from 'next/server'
import { jwtVerify } from 'jose'

export const dynamic = 'force-dynamic'

const SECRET = new TextEncoder().encode(
  process.env.NEXTAUTH_SECRET || process.env.JWT_SECRET || 'default-secret-key-change-in-production'
)

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const token = searchParams.get('token')

    if (!token) {
      return NextResponse.json({ valid: false }, { status: 400 })
    }

    try {
      const { payload } = await jwtVerify(token, SECRET)

      // Verificar se é um token de reset de senha
      if (payload.type !== 'password-reset') {
        return NextResponse.json({ valid: false })
      }

      return NextResponse.json({
        valid: true,
        userId: payload.userId,
        email: payload.email,
      })
    } catch (error) {
      // Token inválido ou expirado
      return NextResponse.json({ valid: false })
    }
  } catch (error) {
    return NextResponse.json({ valid: false }, { status: 500 })
  }
}

