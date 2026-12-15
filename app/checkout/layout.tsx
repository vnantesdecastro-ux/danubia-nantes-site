import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { pageMetadata } from '@/lib/seo'
import { STORE_NAME } from '@/lib/brand'

export const metadata: Metadata = pageMetadata({
  title: 'Checkout',
  description: `Finalize seu pedido no ${STORE_NAME}.`,
  path: '/checkout',
  index: false,
})

export default function CheckoutLayout({ children }: { children: ReactNode }) {
  return children
}
