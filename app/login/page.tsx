'use client'

import React, { Suspense, useState, useEffect, useRef, useCallback } from 'react'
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
  const googleButtonRef = useRef<HTMLDivElement>(null)

  const handleGoogleCallback = useCallback(async (response: any) => {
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
  }, [])

  useEffect(() => {
    // Verificar se foi redirecionado após cadastro
    if (searchParams.get('registered') === 'true') {
      toast.success('Cadastro realizado! Faça login para continuar.')
    }

    // Carregar e inicializar Google Sign In apenas para clientes
    if (!isAdminLogin && typeof window !== 'undefined') {
      // Usar window.location para garantir que pega a variável do build
      const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || (window as any).__NEXT_DATA__?.env?.NEXT_PUBLIC_GOOGLE_CLIENT_ID
      
      console.log('Google Client ID disponível:', clientId ? 'Sim' : 'Não')
      console.log('Client ID valor:', clientId || 'UNDEFINED')
      
      if (!clientId) {
        console.error('NEXT_PUBLIC_GOOGLE_CLIENT_ID não está disponível!')
        console.error('Verifique se a variável está configurada no Vercel e se foi feito redeploy após adicionar.')
        return
      }
      
      if (googleButtonRef.current) {
        // Carregar script do Google
        const loadGoogleScript = () => {
          return new Promise((resolve, reject) => {
            if (window.google) {
              resolve(true)
              return
            }

            const script = document.createElement('script')
            script.src = 'https://accounts.google.com/gsi/client'
            script.async = true
            script.defer = true
            script.onload = () => {
              console.log('Script do Google carregado com sucesso')
              resolve(true)
            }
            script.onerror = () => {
              console.error('Erro ao carregar script do Google')
              reject(new Error('Erro ao carregar Google'))
            }
            document.head.appendChild(script)
          })
        }

        loadGoogleScript()
          .then(() => {
            if (window.google && googleButtonRef.current) {
              console.log('Inicializando Google Sign In com Client ID:', clientId)
              
              try {
                window.google.accounts.id.initialize({
                  client_id: clientId,
                  callback: handleGoogleCallback,
                })

                // Renderizar o botão do Google
                window.google.accounts.id.renderButton(googleButtonRef.current, {
                  type: 'standard',
                  theme: 'outline',
                  size: 'large',
                  text: 'signin_with',
                  width: '100%',
                })
                
                console.log('Botão do Google renderizado com sucesso')
              } catch (error) {
                console.error('Erro ao renderizar botão do Google:', error)
              }
            } else {
              console.error('window.google não está disponível ou googleButtonRef.current é null')
            }
          })
          .catch((error) => {
            console.error('Erro ao carregar Google:', error)
          })
      } else {
        console.error('googleButtonRef.current é null')
      }
    }
  }, [isAdminLogin, searchParams, handleGoogleCallback])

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
              <div ref={googleButtonRef} className="w-full flex justify-center"></div>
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
