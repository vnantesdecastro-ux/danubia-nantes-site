'use client'

import { Suspense, useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'

declare global {
  interface Window {
    google?: any
  }
}

function LoginContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isAdminLogin, setIsAdminLogin] = useState(false)

  useEffect(() => {
    // Verificar se foi redirecionado após cadastro
    if (searchParams.get('registered') === 'true') {
      toast.success('Cadastro realizado! Faça login para continuar.')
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
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao fazer login')
      }

      // Se for login de cliente, guardar token no localStorage
      if (!isAdminLogin && data.token) {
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

  const handleGoogleLogin = async () => {
    if (isAdminLogin) {
      toast.error('Login com Google disponível apenas para clientes')
      return
    }

    try {
      setLoading(true)
      
      const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID
      
      if (!clientId) {
        console.error('NEXT_PUBLIC_GOOGLE_CLIENT_ID não está configurado')
        toast.error('Configuração do Google OAuth não encontrada. Faça um redeploy no Vercel após adicionar a variável.')
        setLoading(false)
        return
      }

      // Carregar Google Identity Services
      if (!window.google) {
        const script = document.createElement('script')
        script.src = 'https://accounts.google.com/gsi/client'
        script.async = true
        script.defer = true
        document.head.appendChild(script)

        await new Promise((resolve, reject) => {
          script.onload = resolve
          script.onerror = () => {
            console.error('Erro ao carregar script do Google')
            reject(new Error('Erro ao carregar Google Identity Services'))
          }
          setTimeout(() => reject(new Error('Timeout ao carregar Google')), 10000)
        })
      }

      // Inicializar Google Sign In
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: handleGoogleCallback,
      })

      // Mostrar o popup de login
      window.google.accounts.id.prompt()
    } catch (error: any) {
      console.error('Erro ao carregar Google:', error)
      toast.error(error.message || 'Erro ao carregar login com Google. Use email e senha para acessar.')
      setLoading(false)
    }
  }

  const handleGoogleCallback = async (response: any) => {
    try {
      setLoading(true)

      // Decodificar o token JWT do Google
      const payload = JSON.parse(atob(response.credential.split('.')[1]))
      
      // Enviar para nossa API
      const apiResponse = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: payload.email,
          name: payload.name,
          picture: payload.picture,
          googleId: payload.sub,
        }),
      })

      const data = await apiResponse.json()

      if (!apiResponse.ok) {
        throw new Error(data.error || 'Erro ao fazer login com Google')
      }

      // Guardar token no localStorage
      if (data.token) {
        localStorage.setItem('auth-token', data.token)
        localStorage.setItem('user', JSON.stringify(data.user))
      }

      toast.success('Login com Google realizado com sucesso!')

      setTimeout(() => {
        if (data.user?.isAdmin) {
          window.location.href = '/admin'
        } else {
          window.location.href = '/minha-conta'
        }
      }, 500)
    } catch (error: any) {
      toast.error(error.message || 'Erro ao fazer login com Google')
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

          {/* Botão Google - apenas para clientes */}
          {!isAdminLogin && (
            <div className="mb-6">
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={loading}
                className="w-full flex items-center justify-center gap-3 rounded-lg border-2 border-gray-300 px-6 py-3 font-semibold transition-colors hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Entrar com Google
              </button>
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
