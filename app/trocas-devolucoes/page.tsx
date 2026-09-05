import type { Metadata } from 'next'
import SitePageBody from '@/components/SitePageBody'
import { getSitePage } from '@/lib/site-pages'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Trocas e Devoluções' }

export default async function TrocasPage() {
  const page = await getSitePage('trocas-devolucoes')
  return <SitePageBody title={page.title} subtitle={page.subtitle} body={page.body} />
}
