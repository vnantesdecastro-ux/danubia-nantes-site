'use client'

import React, { Suspense, useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'
import GoogleSignInButton from '@/components/GoogleSignInButton'

function LoginContent() {
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isAdminLogin, setIsAdminLogin] = useState(false)

  const handleGoogleCredential = useCallback(async (credential: string) => {
    setLoading(true)
    try {
      const apiResponse = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ credential }),
      })

      const data = await apiResponse.json()
      if (!apiResponse.ok) {
        throw new Error(data.error || 'Erro ao fazer login com Google')
      }

      if (data.token) {
        localStorage.setItem('auth-token', data.token)
        localStorage.setItem('user', JSON.stringify(data.user))
      }

      toast.success('Login com Google realizado com sucesso!')
      window.location.href = data.user?.isAdmin ? '/admin' : '/minha-conta'
    } catch (error: any) {
      toast.error(error.message || 'Erro ao fazer login com Google')
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (searchParams.get('registered') === 'true') {
      toast.success('Cadastro realizado! Faça login para continuar.')
    }
    if (searchParams.get('admin') === '1') {
      setIsAdminLogin(true)
    }
  }, [searchParams])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const endpoint = isAdminLogin ? '/api/auth/login' : '/api/auth/client-login'
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao fazer login')
      }

      if (data.token) {
        localStorage.setItem('auth-token', data.token)
        localStorage.setItem('user', JSON.stringify(data.user))
      }

      toast.success('Login realizado com sucesso!')

      // Aguardar um pouco para o toast aparecer e então redirecionar
      setTimeout(() => {
        if (isAdminLogin || data.user?.isAdmin) {
          // Para admin, usar window.location para garantir que o cookie seja lido
          window.location.href = '/admin'
        } else {
          // Para cliente, também usar window.location para garantir que funcione
          window.location.href = '/minha-conta'
        }
      }, 500)
    } catch (error: any) {
      toast.error(error.message || 'Erro ao fazer login')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8 sm:py-16">
      <div className="max-w-md mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6 sm:p-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            {isAdminLogin ? 'Login Admin' : 'Login'}
          </h1>

          <div className="mb-4">
            <button
              onClick={() => setIsAdminLogin(!isAdminLogin)}
              className="text-sm text-amber-600 hover:text-amber-700"
            >
              {isAdminLogin ? 'Sou cliente' : 'Sou administrador'}
            </button>
          </div>

          {!isAdminLogin && (
            <div className="mb-6">
              <GoogleSignInButton onCredential={handleGoogleCredential} disabled={loading} />
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">ou</span>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-3 sm:py-2 text-base focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                placeholder="seu@email.com"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">
                  Senha *
                </label>
                {!isAdminLogin && (
                  <Link
                    href="/esqueci-senha"
                    className="text-sm text-amber-600 hover:text-amber-700 font-medium"
                  >
                    Esqueci minha senha
                  </Link>
                )}
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-3 sm:py-2 text-base focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                placeholder="Sua senha"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-amber-600 px-6 py-3 text-white font-semibold transition-colors hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
          </form>

          {!isAdminLogin && (
            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600">
                Não tem uma conta?{' '}
                <Link href="/cadastro" className="text-amber-600 hover:text-amber-700 font-medium">
                  Criar conta
                </Link>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">Carregando...</div>
      </div>
    }>
      <LoginContent />
    </Suspense>
  )
}
