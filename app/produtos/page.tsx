import type { Metadata } from 'next'
import StoreCatalog from '@/components/StoreCatalog'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  title: 'Produtos',
  description: 'Catálogo de miniaturas e canecas personalizadas da Danúbia Nantes.',
  path: '/produtos',
})

export default function ProductsPage() {
  return <StoreCatalog />
}
