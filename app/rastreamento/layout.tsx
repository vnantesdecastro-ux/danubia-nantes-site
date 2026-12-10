import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  title: 'Rastreamento',
  description: 'Acompanhe o envio do seu pedido da Danúbia Nantes Personalizados.',
  path: '/rastreamento',
})

export default function RastreamentoLayout({ children }: { children: ReactNode }) {
  return children
}
