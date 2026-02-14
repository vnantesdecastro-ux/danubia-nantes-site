import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { jwtVerify } from 'jose'
import { db } from '@/lib/db-simple'

const SECRET = new TextEncoder().encode(
  process.env.NEXTAUTH_SECRET || process.env.JWT_SECRET || 'default-secret-key-change-in-production'
)

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  try {
    // Tentar pegar token do cookie (admin) ou do header (cliente)
    let token: string | null = null
    
    // Verificar header Authorization (cliente)
    const authHeader = request.headers.get('authorization')
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7)
    } else {
      // Verificar cookie (admin)
      const cookieStore = await cookies()
      token = cookieStore.get('auth-token')?.value || null
    }

    if (!token) {
      return NextResponse.json({ user: null })
    }

    try {
      const { payload } = await jwtVerify(token, SECRET)
      const userId = payload.userId as string

      const user = await db.get('SELECT id, email, name, "isAdmin" FROM users WHERE id = ?', [userId])

      if (!user) {
        return NextResponse.json({ user: null })
      }

      return NextResponse.json({
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          isAdmin: user.isAdmin === 1,
        },
      })
    } catch (error) {
      return NextResponse.json({ user: null })
    }
  } catch (error) {
    return NextResponse.json({ user: null })
  }
}
