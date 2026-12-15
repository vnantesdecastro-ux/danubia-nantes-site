import type { Metadata } from 'next'
import SitePageBody from '@/components/SitePageBody'
import { getSitePage } from '@/lib/site-pages'
import { pageMetadata } from '@/lib/seo'
import { STORE_NAME } from '@/lib/brand'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = pageMetadata({
  title: 'Política de Privacidade',
  description: `Como o ${STORE_NAME} trata os dados do pedido, pagamento e contato.`,
  path: '/politica-privacidade',
})

export default async function PoliticaPrivacidadePage() {
  const page = await getSitePage('politica-privacidade')
  return <SitePageBody title={page.title} subtitle={page.subtitle} body={page.body} />
}
