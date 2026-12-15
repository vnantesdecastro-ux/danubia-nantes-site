import type { Metadata } from 'next'
import SitePageBody from '@/components/SitePageBody'
import { getSitePage } from '@/lib/site-pages'
import { pageMetadata } from '@/lib/seo'
import { STORE_NAME } from '@/lib/brand'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = pageMetadata({
  title: 'Trocas e Devoluções',
  description: `Como pedir troca ou falar de um item com defeito no ${STORE_NAME}.`,
  path: '/trocas-devolucoes',
})

export default async function TrocasPage() {
  const page = await getSitePage('trocas-devolucoes')
  return <SitePageBody title={page.title} subtitle={page.subtitle} body={page.body} />
}
