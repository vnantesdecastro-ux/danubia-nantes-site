import { NextRequest, NextResponse } from 'next/server'
import { AUTH_COOKIE, verifyAuthToken } from './lib/jwt'
import { isValidCouponCode, normalizeCouponCode } from './lib/coupon-math'
import { REF_COOKIE, REF_MAX_AGE_SECONDS } from './lib/ref-cookie'

function withRefCookie(request: NextRequest, response: NextResponse) {
  const ref = request.nextUrl.searchParams.get('ref')
  if (!ref) return response

  const code = normalizeCouponCode(ref)
  if (!isValidCouponCode(code)) return response

  response.cookies.set(REF_COOKIE, code, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: REF_MAX_AGE_SECONDS,
    path: '/',
  })
  return response
}

function readToken(request: NextRequest) {
  const cookie = request.cookies.get(AUTH_COOKIE)?.value
  if (cookie) return cookie
  const header = request.headers.get('authorization')
  if (header?.startsWith('Bearer ')) return header.slice(7)
  return null
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (pathname.startsWith('/api/admin')) {
    const token = readToken(request)
    if (!token) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
    }
    try {
      const payload = await verifyAuthToken(token)
      if (!payload.isAdmin || payload.type === 'password-reset' || !payload.userId) {
        return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })
      }
    } catch {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
    }
    return withRefCookie(request, NextResponse.next())
  }

  let response = NextResponse.next()

  if (pathname.startsWith('/admin')) {
    const token = readToken(request)
    if (!token) {
      response = NextResponse.redirect(new URL('/login?admin=1', request.url))
    } else {
      try {
        const payload = await verifyAuthToken(token)
        if (!payload.isAdmin || payload.type === 'password-reset') {
          response = NextResponse.redirect(new URL('/', request.url))
        }
      } catch {
        response = NextResponse.redirect(new URL('/login?admin=1', request.url))
      }
    }
  }

  return withRefCookie(request, response)
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)'],
}
