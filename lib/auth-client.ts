/**
 * Funções de autenticação para clientes (frontend)
 */

export function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('auth-token')
}

export function getUser(): any | null {
  if (typeof window === 'undefined') return null
  const userStr = localStorage.getItem('user')
  return userStr ? JSON.parse(userStr) : null
}

export function setAuth(token: string, user: any) {
  if (typeof window === 'undefined') return
  localStorage.setItem('auth-token', token)
  localStorage.setItem('user', JSON.stringify(user))
}

export function clearAuth() {
  if (typeof window === 'undefined') return
  localStorage.removeItem('auth-token')
  localStorage.removeItem('user')
}

export function isAuthenticated(): boolean {
  return !!getAuthToken()
}

export async function checkAuth(): Promise<any | null> {
  const token = getAuthToken()
  if (!token) return null

  try {
    const response = await fetch('/api/auth/me', {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    })

    if (!response.ok) {
      clearAuth()
      return null
    }

    const data = await response.json()
    return data.user || null
  } catch (error) {
    clearAuth()
    return null
  }
}




