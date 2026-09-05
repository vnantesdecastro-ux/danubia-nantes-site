import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
  title: 'Contato',
  description: 'Fale com a Danúbia Nantes Personalizados.',
}

export default function ContatoLayout({ children }: { children: ReactNode }) {
  return children
}
