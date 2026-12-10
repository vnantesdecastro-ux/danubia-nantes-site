import type { Metadata } from 'next'
import StoreCatalog from '@/components/StoreCatalog'

export const metadata: Metadata = {
  title: 'Loja',
  description: 'Miniaturas e canecas personalizadas da Danúbia Nantes.',
}

export default function ProductsPage() {
  return <StoreCatalog />
}
