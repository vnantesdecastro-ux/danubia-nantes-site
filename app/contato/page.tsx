'use client'

import { FormEvent, useEffect, useState } from 'react'
import toast from 'react-hot-toast'

export default function ContatoPage() {
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', message: '', website: '' })
  const [page, setPage] = useState({
    title: 'Contato',
    subtitle: 'Dúvidas sobre um produto, encomenda personalizada ou status de pedido? Envie uma mensagem.',
    whatsapp: '',
  })

  useEffect(() => {
    fetch('/api/pages/contato')
      .then((response) => response.json())
      .then((data) => {
        if (data?.title) {
          setPage({
            title: data.title,
            subtitle: data.subtitle || '',
            whatsapp: data.whatsapp || process.env.NEXT_PUBLIC_WHATSAPP_PHONE || '',
          })
        }
      })
      .catch(() => {})
  }, [])

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setLoading(true)
    try {
      const response = await fetch('/api/contato', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || 'Não foi possível enviar a mensagem')
      }
      toast.success('Mensagem enviada! Responderemos em breve.')
      setForm({ name: '', email: '', message: '', website: '' })
    } catch (error: any) {
      toast.error(error.message || 'Erro ao enviar mensagem')
    } finally {
      setLoading(false)
    }
  }

  const whatsapp = page.whatsapp || process.env.NEXT_PUBLIC_WHATSAPP_PHONE || ''

  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <p className="text-xs uppercase tracking-[0.22em] text-[#9a3412]">Fale com a gente</p>
      <h1 className="font-display text-4xl text-stone-900 mb-3 mt-2">{page.title}</h1>
      {page.subtitle ? <p className="text-stone-600 mb-8">{page.subtitle}</p> : null}

      {whatsapp && (
        <a
          href={`https://wa.me/${whatsapp.replace(/\D/g, '')}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mb-8 inline-flex items-center rounded-full bg-green-600 px-5 py-3 font-semibold text-white hover:bg-green-700"
        >
          Chamar no WhatsApp
        </a>
      )}

      <form onSubmit={handleSubmit} className="surface-card p-6 space-y-4">
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={(e) => setForm({ ...form, website: e.target.value })}
          className="hidden"
          aria-hidden="true"
        />
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">Nome *</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="field"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">Email *</label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="field"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">Mensagem *</label>
          <textarea
            required
            rows={5}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="field"
          />
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? 'Enviando...' : 'Enviar mensagem'}
        </button>
      </form>
    </div>
  )
}
