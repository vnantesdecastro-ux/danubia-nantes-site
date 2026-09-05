'use client'

import Link from 'next/link'
import { useCartStore } from '@/store/cart-store'
import { clearAuth, getAuthToken, getUser } from '@/lib/auth-client'
import { useEffect, useState } from 'react'
import Logo from '@/components/Logo'

type HeaderUser = {
  id: string
  email: string
  name?: string | null
  isAdmin?: boolean
}

export default function Header() {
  const getItemCount = useCartStore((state) => state.getItemCount)
  const [itemCount, setItemCount] = useState(0)
  const [mounted, setMounted] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [user, setUser] = useState<HeaderUser | null>(null)

  useEffect(() => {
    setMounted(true)
    setItemCount(getItemCount())
    const stored = getUser()
    if (stored) setUser(stored)

    const unsubscribe = useCartStore.subscribe((state) => {
      setItemCount(state.getItemCount())
    })

    const token = getAuthToken()
    fetch('/api/auth/me', {
      credentials: 'include',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.user) setUser(data.user)
      })
      .catch(() => {})

    return unsubscribe
  }, [getItemCount])

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' })
    clearAuth()
    setUser(null)
    setMobileMenuOpen(false)
    window.location.href = '/'
  }

  const navLinkClass =
    'text-[13px] tracking-[0.14em] uppercase text-stone-600 hover:text-[#9a3412] transition-colors'

  return (
    <header className="sticky top-0 z-50 border-b border-[#e4d9c8] bg-[#f4efe6]/90 backdrop-blur-md">
      <div className="container mx-auto flex h-[4.25rem] items-center justify-between px-4">
        <Logo />

        <nav className="hidden md:flex items-center gap-8">
          <Link href="/produtos" className={navLinkClass}>
            Loja
          </Link>
          <Link href="/sobre" className={navLinkClass}>
            Sobre
          </Link>
          <Link href="/contato" className={navLinkClass}>
            Contato
          </Link>
        </nav>

        <div className="flex items-center gap-1 sm:gap-3">
          <Link
            href="/carrinho"
            className="relative flex h-11 w-11 items-center justify-center rounded-full text-stone-700 hover:bg-white/70"
            aria-label="Carrinho"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.7"
                d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
            {mounted && itemCount > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#9a3412] px-1 text-[10px] font-bold text-white">
                {itemCount}
              </span>
            )}
          </Link>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden flex h-11 w-11 items-center justify-center rounded-full text-stone-700"
            aria-label="Menu"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>

          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <>
                <Link href="/minha-conta" className={navLinkClass}>
                  Conta
                </Link>
                {user.isAdmin && (
                  <Link href="/admin" className="btn-primary !px-4 !py-2 text-xs tracking-wide">
                    Painel
                  </Link>
                )}
                <button onClick={handleLogout} className={navLinkClass}>
                  Sair
                </button>
              </>
            ) : (
              <Link href="/login" className="btn-primary !px-5 !py-2.5 text-sm">
                Entrar
              </Link>
            )}
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#e4d9c8] bg-[#f4efe6]">
          <nav className="container mx-auto px-4 py-4 space-y-1">
            <Link href="/produtos" className="block py-3 text-sm font-medium" onClick={() => setMobileMenuOpen(false)}>
              Loja
            </Link>
            <Link href="/sobre" className="block py-3 text-sm font-medium" onClick={() => setMobileMenuOpen(false)}>
              Sobre
            </Link>
            <Link href="/contato" className="block py-3 text-sm font-medium" onClick={() => setMobileMenuOpen(false)}>
              Contato
            </Link>
            {user ? (
              <>
                <Link href="/minha-conta" className="block py-3 text-sm font-medium" onClick={() => setMobileMenuOpen(false)}>
                  Minha conta
                </Link>
                {user.isAdmin && (
                  <Link href="/admin" className="block py-3 text-sm font-medium text-[#9a3412]" onClick={() => setMobileMenuOpen(false)}>
                    Painel
                  </Link>
                )}
                <button onClick={handleLogout} className="block py-3 text-sm font-medium">
                  Sair
                </button>
              </>
            ) : (
              <Link href="/login" className="block py-3 text-sm font-semibold text-[#9a3412]" onClick={() => setMobileMenuOpen(false)}>
                Entrar
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  )
}
