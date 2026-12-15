import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { pageMetadata } from '@/lib/seo'
import { STORE_NAME } from '@/lib/brand'

export const metadata: Metadata = pageMetadata({
  title: 'Minha conta',
  description: `Pedidos e dados da sua conta no ${STORE_NAME}.`,
  path: '/minha-conta',
  index: false,
})

export default function ContaLayout({ children }: { children: ReactNode }) {
  return children
}
