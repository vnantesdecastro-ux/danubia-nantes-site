import type { Metadata } from 'next'
import StoreCatalog from '@/components/StoreCatalog'
import { pageMetadata } from '@/lib/seo'
import { STORE_NAME } from '@/lib/brand'

export const metadata: Metadata = pageMetadata({
  title: 'Loja',
  description: `Miniaturas e canecas personalizadas do ${STORE_NAME}.`,
  path: '/loja',
})

export default function LojaPage() {
  return <StoreCatalog />
}
