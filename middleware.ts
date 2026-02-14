import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { jwtVerify } from 'jose'

const SECRET = new TextEncoder().encode(
  process.env.NEXTAUTH_SECRET || process.env.JWT_SECRET || 'default-secret-key-change-in-production'
)

// Middleware para proteger rotas admin
// Nota: Next.js 16 recomenda usar "proxy" ao invés de "middleware", mas ainda funciona
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Proteger rotas admin
  if (pathname.startsWith('/admin')) {
    const token = request.cookies.get('auth-token')?.value

    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url))
    }

    try {
      const { payload } = await jwtVerify(token, SECRET)
      const isAdmin = payload.isAdmin as boolean

      if (!isAdmin) {
        return NextResponse.redirect(new URL('/', request.url))
      }
    } catch (error) {
      return NextResponse.redirect(new URL('/login', request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: '/admin/:path*',
}

