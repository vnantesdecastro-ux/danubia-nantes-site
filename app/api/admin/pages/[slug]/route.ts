import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth-server'
import { isSitePageSlug, saveSitePage } from '@/lib/site-pages'

export const dynamic = 'force-dynamic'

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const auth = await requireAdmin(request)
  if (auth.error) return auth.error

  const { slug } = await params
  if (!isSitePageSlug(slug)) {
    return NextResponse.json({ error: 'Página não encontrada' }, { status: 404 })
  }

  const body = await request.json()
  const page = await saveSitePage(slug, {
    title: String(body.title || ''),
    subtitle: String(body.subtitle || ''),
    body: String(body.body || ''),
    whatsapp: String(body.whatsapp || ''),
  })

  return NextResponse.json(page)
}
