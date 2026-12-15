import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { pageMetadata } from '@/lib/seo'
import { STORE_NAME } from '@/lib/brand'

export const metadata: Metadata = pageMetadata({
  title: 'Rastreamento',
  description: `Acompanhe o envio do seu pedido do ${STORE_NAME}.`,
  path: '/rastreamento',
})

export default function RastreamentoLayout({ children }: { children: ReactNode }) {
  return children
}
