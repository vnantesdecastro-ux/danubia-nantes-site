import { NextResponse } from 'next/server'
import { getSitePage, isSitePageSlug } from '@/lib/site-pages'

export const dynamic = 'force-dynamic'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  if (!isSitePageSlug(slug)) {
    return NextResponse.json({ error: 'Página não encontrada' }, { status: 404 })
  }

  const page = await getSitePage(slug)
  return NextResponse.json(page)
}
