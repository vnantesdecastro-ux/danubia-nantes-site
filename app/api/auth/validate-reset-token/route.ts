import { NextResponse } from 'next/server'
import { verifyAuthToken } from '@/lib/jwt'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  try {
    const token = new URL(request.url).searchParams.get('token')
    if (!token) {
      return NextResponse.json({ valid: false }, { status: 400 })
    }

    const payload = await verifyAuthToken(token)
    if (payload.type !== 'password-reset') {
      return NextResponse.json({ valid: false })
    }

    return NextResponse.json({
      valid: true,
      userId: payload.userId,
      email: payload.email,
    })
  } catch {
    return NextResponse.json({ valid: false })
  }
}
