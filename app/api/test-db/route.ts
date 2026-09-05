import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET() {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  try {
    await prisma.user.findFirst({ select: { id: true } })
    return NextResponse.json({ status: 'ok', message: 'Prisma funcionando' })
  } catch (error: any) {
    return NextResponse.json(
      { status: 'error', message: 'Erro ao conectar com Prisma', error: error.message },
      { status: 500 }
    )
  }
}
