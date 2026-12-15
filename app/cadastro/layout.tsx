import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { pageMetadata } from '@/lib/seo'
import { STORE_NAME } from '@/lib/brand'

export const metadata: Metadata = pageMetadata({
  title: 'Cadastro',
  description: `Crie sua conta no ${STORE_NAME}.`,
  path: '/cadastro',
  index: false,
})

export default function CadastroLayout({ children }: { children: ReactNode }) {
  return children
}
