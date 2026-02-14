'use client'

import Link from 'next/link'
import { useCartStore } from '@/store/cart-store'
import { useEffect, useState } from 'react'

export default function Header() {
  const getItemCount = useCartStore((state) => state.getItemCount)
  const [itemCount, setItemCount] = useState(0)
  const [mounted, setMounted] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    setMounted(true)
    setItemCount(getItemCount())
    // Atualizar quando o carrinho mudar
    const interval = setInterval(() => {
      setItemCount(getItemCount())
    }, 500)
    return () => clearInterval(interval)
  }, [getItemCount])

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center space-x-2">
          <div className="flex items-center justify-center">
            <div className="relative h-10 w-10 sm:h-12 sm:w-12">
              {/* Logo será adicionado aqui */}
              <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-gradient-to-br from-amber-600 to-amber-800 text-white font-bold text-lg sm:text-xl">
                DN
              </div>
            </div>
            <div className="ml-2 sm:ml-3 hidden sm:block">
              <p className="text-sm font-semibold text-amber-900">DANÚBIA NANTES</p>
              <p className="text-xs text-amber-700">PERSONALIZADOS</p>
            </div>
          </div>
        </Link>

        <nav className="hidden md:flex items-center space-x-6">
          <Link href="/produtos" className="text-sm font-medium text-gray-700 hover:text-amber-600 transition-colors">
            Produtos
          </Link>
          <Link href="/sobre" className="text-sm font-medium text-gray-700 hover:text-amber-600 transition-colors">
            Sobre
          </Link>
          <Link href="/contato" className="text-sm font-medium text-gray-700 hover:text-amber-600 transition-colors">
            Contato
          </Link>
        </nav>

        <div className="flex items-center space-x-2 sm:space-x-4">
          <Link
            href="/carrinho"
            className="relative flex items-center justify-center p-2 text-gray-700 hover:text-amber-600 transition-colors"
          >
            <svg
              className="h-5 w-5 sm:h-6 sm:w-6"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            {mounted && itemCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-amber-600 text-xs font-bold text-white">
                {itemCount}
              </span>
            )}
          </Link>
          
          {/* Menu mobile */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-gray-700 hover:text-amber-600 transition-colors"
            aria-label="Menu"
          >
            <svg
              className="h-6 w-6"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              {mobileMenuOpen ? (
                <path d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>

          {/* Links desktop */}
          <div className="hidden md:flex items-center space-x-4">
            <Link
              href="/minha-conta"
              className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-amber-600 transition-colors"
            >
              Minha Conta
            </Link>
            <Link
              href="/login"
              className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-amber-600 transition-colors"
            >
              Admin
            </Link>
          </div>
        </div>
      </div>

      {/* Menu mobile dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t bg-white">
          <nav className="container mx-auto px-4 py-4 space-y-2">
            <Link
              href="/produtos"
              className="block py-2 text-sm font-medium text-gray-700 hover:text-amber-600 transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              Produtos
            </Link>
            <Link
              href="/sobre"
              className="block py-2 text-sm font-medium text-gray-700 hover:text-amber-600 transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              Sobre
            </Link>
            <Link
              href="/contato"
              className="block py-2 text-sm font-medium text-gray-700 hover:text-amber-600 transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              Contato
            </Link>
            <Link
              href="/minha-conta"
              className="block py-2 text-sm font-medium text-gray-700 hover:text-amber-600 transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              Minha Conta
            </Link>
            <Link
              href="/login"
              className="block py-2 text-sm font-medium text-gray-700 hover:text-amber-600 transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              Admin
            </Link>
          </nav>
        </div>
      )}
    </header>
  )
}

