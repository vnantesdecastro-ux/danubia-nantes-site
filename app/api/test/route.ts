import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    // Testar conexão com o banco
    await prisma.$queryRaw`SELECT 1`
    
    return NextResponse.json({ 
      status: 'ok',
      message: 'Conexão com banco funcionando',
      timestamp: new Date().toISOString()
    })
  } catch (error: any) {
    console.error('Erro no teste:', error)
    return NextResponse.json({ 
      status: 'error',
      message: 'Erro ao conectar com banco',
      error: error.message 
    }, { status: 500 })
  }
}




