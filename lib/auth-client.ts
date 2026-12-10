const USER_KEY = 'user'
const LEGACY_TOKEN_KEY = 'auth-token'

export function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem(LEGACY_TOKEN_KEY)
}

export function getUser(): any | null {
  if (typeof window === 'undefined') return null
  const userStr = localStorage.getItem(USER_KEY)
  return userStr ? JSON.parse(userStr) : null
}

export function rememberUser(user: unknown) {
  if (typeof window === 'undefined') return
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function clearLegacyToken() {
  if (typeof window === 'undefined') return
  localStorage.removeItem(LEGACY_TOKEN_KEY)
}

export function setAuth(_token: string, user: unknown) {
  rememberUser(user)
}

export function clearAuth() {
  if (typeof window === 'undefined') return
  localStorage.removeItem(LEGACY_TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

export function isAuthenticated(): boolean {
  return !!getUser()
}

export async function authFetch(input: RequestInfo | URL, init: RequestInit = {}) {
  const headers = new Headers(init.headers)
  const legacy = getAuthToken()
  if (legacy && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${legacy}`)
  }
  return fetch(input, {
    ...init,
    headers,
    credentials: 'include',
  })
}

export async function migrateLegacySession() {
  const legacy = getAuthToken()
  if (!legacy) return
  try {
    const response = await fetch('/api/auth/session', {
      method: 'POST',
      credentials: 'include',
      headers: { Authorization: `Bearer ${legacy}` },
    })
    if (response.ok) {
      const data = await response.json().catch(() => ({}))
      if (data.user) rememberUser(data.user)
      else localStorage.removeItem(LEGACY_TOKEN_KEY)
      return
    }
    if (response.status === 401) {
      localStorage.removeItem(LEGACY_TOKEN_KEY)
    }
  } catch {
    // Mantém o token antigo para a próxima tentativa.
  }
}

export async function checkAuth(): Promise<any | null> {
  try {
    await migrateLegacySession()
    const response = await authFetch('/api/auth/me')
    if (!response.ok) {
      clearAuth()
      return null
    }
    const data = await response.json()
    if (data.user) rememberUser(data.user)
    return data.user || null
  } catch {
    clearAuth()
    return null
  }
}
