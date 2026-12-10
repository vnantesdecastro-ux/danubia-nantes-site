import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  title: 'Entrar',
  description: 'Entre na sua conta da Danúbia Nantes Personalizados.',
  path: '/login',
  index: false,
})

export default function LoginLayout({ children }: { children: ReactNode }) {
  return children
}
