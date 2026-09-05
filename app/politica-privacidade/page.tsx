import type { Metadata } from 'next'
import SitePageBody from '@/components/SitePageBody'
import { getSitePage } from '@/lib/site-pages'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Política de Privacidade' }

export default async function PoliticaPrivacidadePage() {
  const page = await getSitePage('politica-privacidade')
  return <SitePageBody title={page.title} subtitle={page.subtitle} body={page.body} />
}
