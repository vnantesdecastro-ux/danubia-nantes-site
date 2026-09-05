'use client'

import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'

declare global {
  interface Window {
    google?: any
  }
}

type GoogleSignInButtonProps = {
  onCredential: (credential: string) => Promise<void> | void
  disabled?: boolean
  label?: string
}

function GoogleIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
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
  )
}

function loadGoogleScript() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('window indisponível'))
  }
  if (window.google?.accounts?.id) {
    return Promise.resolve()
  }

  const existing = document.querySelector<HTMLScriptElement>('script[src="https://accounts.google.com/gsi/client"]')
  if (existing) {
    return new Promise<void>((resolve, reject) => {
      if (window.google?.accounts?.id) {
        resolve()
        return
      }
      existing.addEventListener('load', () => resolve())
      existing.addEventListener('error', () => reject(new Error('Falha ao carregar Google')))
    })
  }

  return new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Falha ao carregar Google'))
    document.head.appendChild(script)
  })
}

export default function GoogleSignInButton({
  onCredential,
  disabled = false,
  label = 'Entrar com Google',
}: GoogleSignInButtonProps) {
  const [clientId, setClientId] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    fetch('/api/auth/google-config')
      .then((response) => response.json())
      .then((data) => setClientId(data.clientId || ''))
      .catch(() => setClientId(''))
  }, [])

  const handleClick = useCallback(async () => {
    if (disabled || busy) return

    const id =
      clientId ||
      process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ||
      ''

    if (!id) {
      toast.error('Login com Google ainda não está configurado. Defina NEXT_PUBLIC_GOOGLE_CLIENT_ID no .env.')
      return
    }

    setBusy(true)
    try {
      await loadGoogleScript()

      window.google.accounts.id.initialize({
        client_id: id,
        callback: async (response: { credential?: string }) => {
          if (!response.credential) {
            toast.error('Não foi possível obter o login do Google')
            setBusy(false)
            return
          }
          try {
            await onCredential(response.credential)
          } finally {
            setBusy(false)
          }
        },
        ux_mode: 'popup',
        auto_select: false,
        cancel_on_tap_outside: true,
        use_fedcm_for_prompt: true,
      })

      window.google.accounts.id.prompt((notification: any) => {
        if (notification?.isNotDisplayed?.() || notification?.isSkippedMoment?.()) {
          const host = document.createElement('div')
          host.style.position = 'fixed'
          host.style.left = '-9999px'
          document.body.appendChild(host)
          window.google.accounts.id.renderButton(host, {
            type: 'standard',
            theme: 'outline',
            size: 'large',
            text: 'continue_with',
            width: 320,
            locale: 'pt-BR',
          })
          requestAnimationFrame(() => {
            const official = host.querySelector('div[role="button"]') as HTMLElement | null
            official?.click()
            setTimeout(() => host.remove(), 8000)
            setBusy(false)
          })
        } else {
          setBusy(false)
        }
      })
    } catch (error: any) {
      toast.error(error.message || 'Erro ao abrir o login do Google')
      setBusy(false)
    }
  }, [busy, clientId, disabled, onCredential])

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled || busy}
      className="w-full flex items-center justify-center gap-3 rounded-lg border-2 border-gray-300 bg-white px-6 py-3 font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <GoogleIcon />
      {busy ? 'Conectando...' : label}
    </button>
  )
}
