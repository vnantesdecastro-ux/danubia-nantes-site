import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { pageMetadata } from '@/lib/seo'
import { STORE_NAME } from '@/lib/brand'

export const metadata: Metadata = pageMetadata({
  title: 'Entrar',
  description: `Entre na sua conta do ${STORE_NAME}.`,
  path: '/login',
  index: false,
})

export default function LoginLayout({ children }: { children: ReactNode }) {
  return children
}
