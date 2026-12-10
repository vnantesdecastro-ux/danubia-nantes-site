import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  title: 'Cadastro',
  description: 'Crie sua conta na Danúbia Nantes Personalizados.',
  path: '/cadastro',
  index: false,
})

export default function CadastroLayout({ children }: { children: ReactNode }) {
  return children
}
