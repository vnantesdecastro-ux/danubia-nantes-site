import { NextResponse } from 'next/server'
import { verifyAuthToken } from '@/lib/jwt'
import { peekPasswordResetToken } from '@/lib/password-reset'
import { tooManyRequests } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const limited = tooManyRequests(request, 'validate-reset', 20, 15 * 60 * 1000)
  if (limited) return limited

  try {
    const token = new URL(request.url).searchParams.get('token') || ''
    if (!token) {
      return NextResponse.json({ valid: false }, { status: 400 })
    }

    if (await peekPasswordResetToken(token)) {
      return NextResponse.json({ valid: true })
    }

    if (token.split('.').length === 3) {
      const payload = await verifyAuthToken(token)
      if (payload.type === 'password-reset' && payload.userId) {
        return NextResponse.json({ valid: true })
      }
    }

    return NextResponse.json({ valid: false })
  } catch {
    return NextResponse.json({ valid: false })
  }
}
