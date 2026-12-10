import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  title: 'Contato',
  description: 'Fale com a Danúbia Nantes Personalizados sobre encomendas, pedidos e dúvidas.',
  path: '/contato',
})

export default function ContatoLayout({ children }: { children: ReactNode }) {
  return children
}
