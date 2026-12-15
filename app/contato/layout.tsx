import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { pageMetadata } from '@/lib/seo'
import { STORE_NAME } from '@/lib/brand'

export const metadata: Metadata = pageMetadata({
  title: 'Contato',
  description: `Fale com o ${STORE_NAME} sobre encomendas, pedidos e dúvidas.`,
  path: '/contato',
})

export default function ContatoLayout({ children }: { children: ReactNode }) {
  return children
}
