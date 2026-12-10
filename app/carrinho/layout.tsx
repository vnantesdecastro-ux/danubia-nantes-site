import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  title: 'Carrinho',
  description: 'Revise as peças escolhidas antes de finalizar o pedido.',
  path: '/carrinho',
  index: false,
})

export default function CarrinhoLayout({ children }: { children: ReactNode }) {
  return children
}
