import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  title: 'Redefinir senha',
  description: 'Escolha uma nova senha para a sua conta.',
  path: '/redefinir-senha',
  index: false,
})

export default function RedefinirSenhaLayout({ children }: { children: ReactNode }) {
  return children
}
