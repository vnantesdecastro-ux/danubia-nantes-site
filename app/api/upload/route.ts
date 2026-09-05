import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth-server'
import { saveUploadedImage, validateImageFile } from '@/lib/storage'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  try {
    const { error } = await requireAdmin(request)
    if (error) return error

    const formData = await request.formData()
    const file = formData.get('file') as File | null

    if (!file) {
      return NextResponse.json({ error: 'Nenhum arquivo enviado' }, { status: 400 })
    }

    const validationError = validateImageFile(file)
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 })
    }

    const url = await saveUploadedImage(file)
    return NextResponse.json({ success: true, url, fileName: url.split('/').pop() })
  } catch (error: any) {
    console.error('Erro ao fazer upload:', error)
    return NextResponse.json(
      { error: 'Erro ao fazer upload da imagem', details: error.message },
      { status: 500 }
    )
  }
}
