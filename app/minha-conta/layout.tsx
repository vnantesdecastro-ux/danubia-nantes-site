import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  title: 'Minha conta',
  description: 'Pedidos e dados da sua conta na Danúbia Nantes Personalizados.',
  path: '/minha-conta',
  index: false,
})

export default function ContaLayout({ children }: { children: ReactNode }) {
  return children
}
