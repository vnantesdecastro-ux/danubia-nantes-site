import type { Metadata } from 'next'
import SitePageBody from '@/components/SitePageBody'
import { getSitePage } from '@/lib/site-pages'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Termos de Uso' }

export default async function TermosPage() {
  const page = await getSitePage('termos')
  return <SitePageBody title={page.title} subtitle={page.subtitle} body={page.body} />
}
