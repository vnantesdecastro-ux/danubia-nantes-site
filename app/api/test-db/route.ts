import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function GET() {
  try {
    // Testar busca de usuário
    const user = await prisma.user.findFirst()
    
    return NextResponse.json({ 
      status: 'ok',
      message: 'Prisma funcionando',
      userFound: !!user,
      userEmail: user?.email || null
    })
  } catch (error: any) {
    console.error('Erro no teste do banco:', error)
    return NextResponse.json({ 
      status: 'error',
      message: 'Erro ao conectar com Prisma',
      error: error.message,
      stack: error.stack?.substring(0, 500)
    }, { status: 500 })
  }
}




