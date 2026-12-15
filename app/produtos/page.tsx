import type { Metadata } from 'next'
import StoreCatalog from '@/components/StoreCatalog'
import { pageMetadata } from '@/lib/seo'
import { STORE_NAME } from '@/lib/brand'

export const metadata: Metadata = pageMetadata({
  title: 'Produtos',
  description: `Catálogo de miniaturas e canecas personalizadas do ${STORE_NAME}.`,
  path: '/produtos',
})

export default function ProductsPage() {
  return <StoreCatalog />
}
