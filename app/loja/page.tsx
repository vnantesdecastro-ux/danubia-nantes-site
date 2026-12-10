import type { Metadata } from 'next'
import StoreCatalog from '@/components/StoreCatalog'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  title: 'Loja',
  description: 'Miniaturas e canecas personalizadas da Danúbia Nantes.',
  path: '/loja',
})

export default function LojaPage() {
  return <StoreCatalog />
}
