import { NextResponse } from 'next/server'
import { getAuthUser } from '@/lib/auth-server'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const user = await getAuthUser(request)
  return NextResponse.json({ user })
}
