import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  title: 'Esqueci a senha',
  description: 'Receba um link para redefinir a senha da sua conta.',
  path: '/esqueci-senha',
  index: false,
})

export default function EsqueciSenhaLayout({ children }: { children: ReactNode }) {
  return children
}
