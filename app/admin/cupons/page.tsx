'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import AdminNav from '@/components/AdminNav'
import CouponForm, { emptyCouponForm, formToPayload, type CouponFormValue } from '@/components/CouponForm'
import { formatPrice } from '@/lib/utils'

type CouponRow = {
  id: string
  code: string
  influencerName: string
  contact: string | null
  commissionType: 'FIXED_PER_UNIT' | 'PERCENT'
  commissionValue: number
  discountType: 'NONE' | 'FIXED' | 'PERCENT'
  discountValue: number
  active: boolean
  maxUses: number | null
  uses: number
}

function commissionText(coupon: CouponRow) {
  if (coupon.commissionType === 'PERCENT') return `${coupon.commissionValue}% do subtotal`
  return `${formatPrice(coupon.commissionValue)} por unidade`
}

function discountText(coupon: CouponRow) {
  if (coupon.discountType === 'NONE' || coupon.discountValue <= 0) return 'Sem desconto'
  if (coupon.discountType === 'PERCENT') return `${coupon.discountValue}%`
  return formatPrice(coupon.discountValue)
}

export default function AdminCouponsPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [pending, setPending] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<CouponFormValue>(emptyCouponForm())
  const [coupons, setCoupons] = useState<CouponRow[]>([])

  useEffect(() => {
    async function load() {
      try {
        const me = await fetch('/api/auth/me')
        const auth = await me.json()
        if (!auth.user?.isAdmin) {
          router.push('/login')
          return
        }
        const response = await fetch('/api/admin/coupons')
        if (response.ok) setCoupons(await response.json())
      } catch {
        router.push('/login')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [router])

  async function createCoupon() {
    setPending(true)
    try {
      const response = await fetch('/api/admin/coupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formToPayload(form)),
      })
      const data = await response.json()
      if (!response.ok) {
        toast.error(data.error || 'Não foi possível criar o cupom')
        return
      }
      toast.success('Cupom criado')
      setForm(emptyCouponForm())
      setShowForm(false)
      const list = await fetch('/api/admin/coupons')
      if (list.ok) setCoupons(await list.json())
    } catch {
      toast.error('Não foi possível criar o cupom')
    } finally {
      setPending(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-lg">Carregando...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Cupons de influenciadoras</h1>
            <p className="text-sm text-gray-600">A comissão é anotada aqui. O Mercado Pago continua recebendo o pagamento inteiro.</p>
          </div>
          <button
            type="button"
            onClick={() => setShowForm((open) => !open)}
            className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 whitespace-nowrap"
          >
            {showForm ? 'Fechar' : 'Novo cupom'}
          </button>
        </div>
      </header>
      <AdminNav current="/admin/cupons" />
      <main className="container mx-auto px-4 py-8 space-y-6">
        {showForm && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Novo cupom</h2>
            <CouponForm value={form} onChange={setForm} onSubmit={createCoupon} pending={pending} submitLabel="Criar cupom" />
          </div>
        )}

        {coupons.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <p className="text-gray-600">Nenhum cupom ainda. Crie o primeiro quando for combinar com uma influenciadora.</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50 text-left text-gray-600">
                <tr>
                  <th className="px-4 py-3 font-medium">Código</th>
                  <th className="px-4 py-3 font-medium">Influenciadora</th>
                  <th className="px-4 py-3 font-medium">Comissão</th>
                  <th className="px-4 py-3 font-medium">Desconto</th>
                  <th className="px-4 py-3 font-medium">Usos</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {coupons.map((coupon) => (
                  <tr key={coupon.id} className="border-t">
                    <td className="px-4 py-3">
                      <Link href={`/admin/cupons/${coupon.id}`} className="font-semibold text-amber-700 hover:text-amber-800">
                        {coupon.code}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-gray-900">{coupon.influencerName}</div>
                      {coupon.contact && <div className="text-gray-500">{coupon.contact}</div>}
                    </td>
                    <td className="px-4 py-3">{commissionText(coupon)}</td>
                    <td className="px-4 py-3">{discountText(coupon)}</td>
                    <td className="px-4 py-3">
                      {coupon.uses}
                      {coupon.maxUses != null ? ` / ${coupon.maxUses}` : ''}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${coupon.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                        {coupon.active ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  )
}
