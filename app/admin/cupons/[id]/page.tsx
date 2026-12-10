'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import AdminNav from '@/components/AdminNav'
import CouponForm, { couponToForm, formToPayload, type CouponFormValue } from '@/components/CouponForm'
import { formatPrice } from '@/lib/utils'

type Report = {
  paidOrders: number
  itemsSold: number
  revenue: number
  commissionOwed: number
  commissionPaid: number
  refPath: string
  code: string
}

type PayoutOrder = {
  id: string
  orderNumber: string
  commissionAmount: number
  status: string
  paymentStatus: string
}

type Payout = {
  id: string
  amount: number
  note: string | null
  paidAt: string
  orders: PayoutOrder[]
}

type CouponDetail = {
  id: string
  code: string
  influencerName: string
  contact: string | null
  commissionType: 'FIXED_PER_UNIT' | 'PERCENT'
  commissionValue: number
  discountType: 'NONE' | 'FIXED' | 'PERCENT'
  discountValue: number
  active: boolean
  startsAt: string | null
  expiresAt: string | null
  maxUses: number | null
  payouts: Payout[]
}

const PERIODS = [
  { id: 'all', label: 'Tudo' },
  { id: 'monthly', label: 'Último mês' },
  { id: 'quarterly', label: 'Últimos 3 meses' },
  { id: 'semiannual', label: 'Últimos 6 meses' },
  { id: 'annual', label: 'Último ano' },
]

export default function AdminCouponDetailPage() {
  const router = useRouter()
  const params = useParams<{ id: string }>()
  const id = params.id
  const [loading, setLoading] = useState(true)
  const [pending, setPending] = useState(false)
  const [paying, setPaying] = useState(false)
  const [coupon, setCoupon] = useState<CouponDetail | null>(null)
  const [form, setForm] = useState<CouponFormValue | null>(null)
  const [report, setReport] = useState<Report | null>(null)
  const [period, setPeriod] = useState('all')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [note, setNote] = useState('')
  const [origin, setOrigin] = useState('')

  async function loadCoupon() {
    const response = await fetch(`/api/admin/coupons/${id}`)
    if (!response.ok) return null
    const data = (await response.json()) as CouponDetail
    setCoupon(data)
    setForm(couponToForm(data))
    return data
  }

  async function loadReport(nextPeriod = period, nextFrom = from, nextTo = to) {
    const query = new URLSearchParams({ period: nextFrom || nextTo ? 'custom' : nextPeriod })
    if (nextFrom) query.set('from', nextFrom)
    if (nextTo) query.set('to', nextTo)
    const response = await fetch(`/api/admin/coupons/${id}/report?${query}`)
    const data = await response.json()
    if (!response.ok) {
      toast.error(data.error || 'Não foi possível carregar o relatório')
      return
    }
    setReport(data)
  }

  useEffect(() => {
    async function load() {
      try {
        const me = await fetch('/api/auth/me')
        const auth = await me.json()
        if (!auth.user?.isAdmin) {
          router.push('/login')
          return
        }
        setOrigin(window.location.origin)
        await loadCoupon()
        await loadReport('all', '', '')
      } catch {
        router.push('/login')
      } finally {
        setLoading(false)
      }
    }
    load()
    // carga inicial
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, router])

  async function save() {
    if (!form) return
    setPending(true)
    try {
      const response = await fetch(`/api/admin/coupons/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formToPayload(form)),
      })
      const data = await response.json()
      if (!response.ok) {
        toast.error(data.error || 'Não foi possível salvar')
        return
      }
      toast.success('Cupom atualizado')
      await loadCoupon()
      await loadReport()
    } catch {
      toast.error('Não foi possível salvar')
    } finally {
      setPending(false)
    }
  }

  async function remove() {
    if (!coupon) return
    if (!window.confirm(`Excluir o cupom ${coupon.code}? Só é possível se ele ainda não tiver pedidos.`)) return
    const response = await fetch(`/api/admin/coupons/${id}`, { method: 'DELETE' })
    const data = await response.json()
    if (!response.ok) {
      toast.error(data.error || 'Não foi possível excluir')
      return
    }
    toast.success('Cupom excluído')
    router.push('/admin/cupons')
  }

  async function copyLink() {
    if (!report) return
    const url = `${window.location.origin}${report.refPath}`
    try {
      await navigator.clipboard.writeText(url)
      toast.success('Link copiado')
    } catch {
      toast.error('Não foi possível copiar. Selecione o link abaixo.')
    }
  }

  async function markPaid() {
    if (!report || report.commissionOwed <= 0 || !coupon) return
    const confirmed = window.confirm(
      `Marcar ${formatPrice(report.commissionOwed)} como pago para ${coupon.influencerName}? Isso só anota a transferência. O dinheiro não sai do Mercado Pago.`
    )
    if (!confirmed) return

    setPaying(true)
    try {
      const response = await fetch(`/api/admin/coupons/${id}/payout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ period: from || to ? 'custom' : period, from, to, note }),
      })
      const data = await response.json()
      if (!response.ok) {
        toast.error(data.error || 'Não foi possível marcar como pago')
        return
      }
      toast.success(data.message || 'Comissão marcada como paga')
      setNote('')
      await loadCoupon()
      await loadReport()
    } catch {
      toast.error('Não foi possível marcar como pago')
    } finally {
      setPaying(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-lg">Carregando...</div>
      </div>
    )
  }

  if (!form || !coupon) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-lg text-gray-600">Cupom não encontrado.</div>
      </div>
    )
  }

  const refUrl = report ? `${origin}${report.refPath}` : ''

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{coupon.influencerName}</h1>
            <p className="text-sm text-gray-600">Cupom {coupon.code}</p>
          </div>
          <Link href="/admin/cupons" className="text-sm text-gray-700 hover:text-amber-600">
            ← Voltar
          </Link>
        </div>
      </header>
      <AdminNav current="/admin/cupons" />

      <main className="container mx-auto px-4 py-8 space-y-6">
        <section className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Link de indicação</h2>
          <p className="text-sm text-gray-600 mb-3">Quem abrir esse link fica com o cupom por 30 dias. Digitar outro código no carrinho substitui o link.</p>
          <div className="flex flex-col sm:flex-row gap-2">
            <input readOnly value={refUrl} className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm bg-gray-50" />
            <button type="button" onClick={copyLink} className="px-4 py-2 bg-gray-900 text-white rounded-lg">
              Copiar link
            </button>
          </div>
        </section>

        <section className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Relatório</h2>
          <p className="text-sm text-gray-600 mb-4">
            Entram só pedidos com pagamento aprovado. Cancelados, recusados e reembolsados ficam de fora. A comissão é calculada no preço anunciado, antes de qualquer desconto.
          </p>
          <div className="flex flex-wrap gap-2 mb-4">
            {PERIODS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setPeriod(item.id)
                  setFrom('')
                  setTo('')
                  loadReport(item.id, '', '')
                }}
                className={`px-4 py-2 rounded-lg text-sm font-medium ${
                  period === item.id && !from && !to ? 'bg-amber-600 text-white' : 'bg-gray-100 text-gray-700'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-3 items-end mb-6">
            <label className="text-sm text-gray-700">
              De
              <input type="date" value={from} onChange={(event) => setFrom(event.target.value)} className="mt-1 block rounded-md border border-gray-300 px-3 py-2" />
            </label>
            <label className="text-sm text-gray-700">
              Até
              <input type="date" value={to} onChange={(event) => setTo(event.target.value)} className="mt-1 block rounded-md border border-gray-300 px-3 py-2" />
            </label>
            <button type="button" onClick={() => loadReport()} className="px-4 py-2 border border-gray-300 rounded-lg text-sm">
              Filtrar datas
            </button>
          </div>

          {report && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
                <Stat label="Pedidos pagos" value={String(report.paidOrders)} />
                <Stat label="Itens vendidos" value={String(report.itemsSold)} />
                <Stat label="Receita" value={formatPrice(report.revenue)} />
                <Stat label="Comissão a pagar" value={formatPrice(report.commissionOwed)} />
                <Stat label="Comissão paga" value={formatPrice(report.commissionPaid)} />
              </div>
              <label className="block text-sm text-gray-700 mb-2">
                Anotação (opcional)
                <input
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="Ex.: PIX enviado em 10/12"
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
                />
              </label>
              <button
                type="button"
                disabled={paying || report.commissionOwed <= 0}
                onClick={markPaid}
                className="px-5 py-3 bg-amber-600 text-white rounded-lg disabled:opacity-50"
              >
                {paying ? 'Salvando...' : 'Marcar como pago'}
              </button>
            </>
          )}
        </section>

        <section className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Histórico de pagamentos</h2>
          {coupon.payouts.length === 0 ? (
            <p className="text-sm text-gray-600">Nenhuma comissão marcada como paga ainda.</p>
          ) : (
            <div className="space-y-4">
              {coupon.payouts.map((payout) => (
                <div key={payout.id} className="border rounded-lg p-4">
                  <div className="flex flex-wrap justify-between gap-2">
                    <p className="font-semibold text-gray-900">{formatPrice(payout.amount)}</p>
                    <p className="text-sm text-gray-600">
                      {new Date(payout.paidAt).toLocaleString('pt-BR')}
                    </p>
                  </div>
                  {payout.note && <p className="text-sm text-gray-700 mt-1">{payout.note}</p>}
                  <ul className="mt-2 text-sm text-gray-600 space-y-1">
                    {payout.orders.map((order) => (
                      <li key={order.id}>
                        Pedido #{order.orderNumber} — {formatPrice(order.commissionAmount)}
                        {order.status === 'CANCELLED' || order.paymentStatus === 'refunded' || order.paymentStatus === 'cancelled'
                          ? ' (depois cancelado ou reembolsado)'
                          : ''}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Editar cupom</h2>
          <CouponForm value={form} onChange={setForm} onSubmit={save} pending={pending} submitLabel="Salvar alterações" />
          <button type="button" onClick={remove} className="mt-4 text-sm text-red-600 hover:text-red-700">
            Excluir cupom
          </button>
        </section>
      </main>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-gray-200 p-4">
      <p className="text-xs uppercase tracking-wide text-gray-500">{label}</p>
      <p className="mt-1 text-xl font-semibold text-gray-900">{value}</p>
    </div>
  )
}
