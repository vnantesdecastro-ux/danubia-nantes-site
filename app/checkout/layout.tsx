import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  title: 'Checkout',
  description: 'Finalize seu pedido na Danúbia Nantes Personalizados.',
  path: '/checkout',
  index: false,
})

export default function CheckoutLayout({ children }: { children: ReactNode }) {
  return children
}
