import type { Metadata } from 'next'
import SitePageBody from '@/components/SitePageBody'
import { getSitePage } from '@/lib/site-pages'
import { pageMetadata } from '@/lib/seo'
import { STORE_NAME } from '@/lib/brand'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = pageMetadata({
  title: 'Termos de Uso',
  description: `Condições de uso da loja ${STORE_NAME}.`,
  path: '/termos',
})

export default async function TermosPage() {
  const page = await getSitePage('termos')
  return <SitePageBody title={page.title} subtitle={page.subtitle} body={page.body} />
}
