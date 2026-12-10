'use client'

import Link from 'next/link'

const LINKS = [
  { href: '/admin', label: 'Dashboard' },
  { href: '/admin/produtos', label: 'Produtos' },
  { href: '/admin/pedidos', label: 'Pedidos' },
  { href: '/admin/financeiro', label: 'Financeiro' },
  { href: '/admin/cupons', label: 'Cupons' },
  { href: '/admin/paginas', label: 'Páginas' },
]

export default function AdminNav({ current }: { current: string }) {
  return (
    <nav className="bg-white border-b">
      <div className="container mx-auto px-4">
        <div className="flex gap-6 overflow-x-auto">
          {LINKS.map((link) => {
            const active = current === link.href
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'text-amber-600 border-b-2 border-amber-600'
                    : 'text-gray-700 hover:text-amber-600'
                }`}
              >
                {link.label}
              </Link>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
