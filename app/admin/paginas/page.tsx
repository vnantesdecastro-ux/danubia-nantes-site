'use client'

import { FormEvent, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { getAuthToken } from '@/lib/auth-client'
import { PAGE_LABELS, SITE_PAGE_SLUGS, type SitePageSlug } from '@/lib/site-page-data'

export default function AdminPagesPage() {
  const router = useRouter()
  const [slug, setSlug] = useState<SitePageSlug>('sobre')
  const [title, setTitle] = useState('')
  const [subtitle, setSubtitle] = useState('')
  const [body, setBody] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch('/api/auth/me', { credentials: 'include' })
      .then((response) => response.json())
      .then((data) => {
        if (!data.user?.isAdmin) {
          router.push('/login?admin=1')
        }
      })
      .catch(() => router.push('/login?admin=1'))
  }, [router])

  useEffect(() => {
    setLoading(true)
    fetch(`/api/pages/${slug}`)
      .then((response) => response.json())
      .then((data) => {
        setTitle(data.title || '')
        setSubtitle(data.subtitle || '')
        setBody(data.body || '')
        setWhatsapp(data.whatsapp || '')
      })
      .finally(() => setLoading(false))
  }, [slug])

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setSaving(true)
    try {
      const token = getAuthToken()
      const response = await fetch(`/api/admin/pages/${slug}`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ title, subtitle, body, whatsapp }),
      })
      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || 'Não foi possível salvar')
      }
      toast.success('Página salva.')
    } catch (error: any) {
      toast.error(error.message || 'Erro ao salvar')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Textos do site</h1>
            <p className="text-sm text-gray-600">Edite Sobre, Contato e as páginas de ajuda.</p>
          </div>
          <Link href="/admin" className="text-sm text-gray-700 hover:text-amber-600">
            Voltar ao painel
          </Link>
        </div>
      </header>

      <nav className="bg-white border-b">
        <div className="container mx-auto px-4 flex gap-6 overflow-x-auto">
          <Link href="/admin" className="px-4 py-3 text-sm text-gray-700">Dashboard</Link>
          <Link href="/admin/produtos" className="px-4 py-3 text-sm text-gray-700">Produtos</Link>
          <Link href="/admin/pedidos" className="px-4 py-3 text-sm text-gray-700">Pedidos</Link>
          <Link href="/admin/financeiro" className="px-4 py-3 text-sm text-gray-700">Financeiro</Link>
          <Link href="/admin/paginas" className="px-4 py-3 text-sm font-medium text-amber-600 border-b-2 border-amber-600">
            Páginas
          </Link>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8 max-w-3xl">
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Qual página</label>
            <select
              value={slug}
              onChange={(event) => setSlug(event.target.value as SitePageSlug)}
              className="w-full rounded-md border border-gray-300 px-3 py-2"
            >
              {SITE_PAGE_SLUGS.map((item) => (
                <option key={item} value={item}>
                  {PAGE_LABELS[item]}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <p className="text-gray-500">Carregando texto...</p>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Título</label>
                <input value={title} onChange={(event) => setTitle(event.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Texto de cima</label>
                <input value={subtitle} onChange={(event) => setSubtitle(event.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Texto principal</label>
                <textarea
                  rows={12}
                  value={body}
                  onChange={(event) => setBody(event.target.value)}
                  className="w-full rounded-md border border-gray-300 px-3 py-2"
                />
                <p className="mt-1 text-xs text-gray-500">Para um parágrafo novo, deixe uma linha em branco.</p>
              </div>
              {slug === 'contato' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp (só números, com DDD)</label>
                  <input value={whatsapp} onChange={(event) => setWhatsapp(event.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2" placeholder="5545999999999" />
                </div>
              )}
              <button type="submit" disabled={saving} className="px-6 py-3 bg-amber-600 text-white rounded-lg hover:bg-amber-700 disabled:opacity-50">
                {saving ? 'Salvando...' : 'Salvar página'}
              </button>
            </>
          )}
        </form>
      </main>
    </div>
  )
}
