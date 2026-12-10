'use client'

import { useEffect, useRef, useState } from 'react'

export type AppliedCoupon = {
  code: string
  influencerName: string
  discountType: 'NONE' | 'FIXED' | 'PERCENT'
  discountValue: number
  discountAmount: number
  serverSubtotal: number | null
  message: string
}

const TOUCHED_KEY = 'dn-coupon-touched'
const CODE_KEY = 'dn-coupon-code'

export default function CouponField({
  items,
  onChange,
}: {
  items: { id: string; quantity: number }[]
  onChange: (state: { ready: boolean; coupon: AppliedCoupon | null }) => void
}) {
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [coupon, setCoupon] = useState<AppliedCoupon | null>(null)
  const onChangeRef = useRef(onChange)
  const requestId = useRef(0)
  onChangeRef.current = onChange
  const itemsKey = JSON.stringify(items)

  async function validate(raw: string, persist: boolean) {
    const code = raw.trim()
    if (!code) {
      requestId.current += 1
      setCoupon(null)
      setError('')
      if (persist) {
        localStorage.setItem(TOUCHED_KEY, '1')
        localStorage.setItem(CODE_KEY, '')
      }
      onChangeRef.current({ ready: true, coupon: null })
      return
    }

    const current = ++requestId.current
    setLoading(true)
    setError('')
    try {
      const response = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, items: JSON.parse(itemsKey) }),
      })
      const data = await response.json()
      if (current !== requestId.current) return
      if (!response.ok || !data.valid || !data.code) {
        setCoupon(null)
        setError(data.error || 'Cupom inválido')
        onChangeRef.current({ ready: true, coupon: null })
        return
      }

      const applied: AppliedCoupon = {
        code: data.code,
        influencerName: data.influencerName,
        discountType: data.discountType,
        discountValue: data.discountValue,
        discountAmount: data.discountAmount || 0,
        serverSubtotal: typeof data.serverSubtotal === 'number' ? data.serverSubtotal : null,
        message: data.message,
      }
      if (current !== requestId.current) return
      setCoupon(applied)
      setInput(applied.code)
      if (persist) {
        localStorage.setItem(TOUCHED_KEY, '1')
        localStorage.setItem(CODE_KEY, applied.code)
      }
      onChangeRef.current({ ready: true, coupon: applied })
    } catch {
      setCoupon(null)
      setError('Não foi possível validar o cupom')
      onChangeRef.current({ ready: true, coupon: null })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let cancelled = false

    async function load() {
      const touched = localStorage.getItem(TOUCHED_KEY) === '1'
      const stored = localStorage.getItem(CODE_KEY) || ''
      if (touched) {
        if (!cancelled) setInput(stored)
        if (!stored) {
          if (!cancelled) {
            setCoupon(null)
            setError('')
            onChangeRef.current({ ready: true, coupon: null })
          }
          return
        }
        if (!cancelled) await validate(stored, false)
        return
      }

      try {
        const response = await fetch('/api/coupons/current')
        const data = await response.json()
        if (cancelled) return
        if (data.code) {
          setInput(data.code)
          await validate(data.code, false)
          return
        }
        if (data.error) setError(data.error)
      } catch {
        // o pedido segue sem cupom se a leitura do link falhar
      }

      if (!cancelled) onChangeRef.current({ ready: true, coupon: null })
    }

    load()
    return () => {
      cancelled = true
    }
    // validate lê itemsKey atual
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemsKey])

  return (
    <div className="mb-6">
      <label htmlFor="coupon-code" className="block text-sm font-medium text-gray-700 mb-2">
        Cupom de influenciadora
      </label>
      <p className="text-xs text-gray-500 mb-2">
        Se você chegou por um link de indicação, o código entra aqui. O preço só muda quando o cupom tem desconto.
      </p>
      <div className="flex flex-col gap-2 min-[420px]:flex-row">
        <input
          id="coupon-code"
          value={input}
          autoComplete="off"
          placeholder="Código"
          onChange={(event) => setInput(event.target.value.toUpperCase())}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              validate(input, true)
            }
          }}
          className="min-w-0 flex-1 rounded-md border border-gray-300 px-3 py-2 uppercase focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
        />
        <button
          type="button"
          onClick={() => validate(input, true)}
          disabled={loading}
          className="shrink-0 rounded-md bg-gray-800 px-4 py-2 text-white hover:bg-gray-900 disabled:opacity-50"
        >
          {loading ? '...' : 'Aplicar'}
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      {coupon && (
        <div className="mt-3 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-950">
          <p>{coupon.message}</p>
          <button
            type="button"
            className="mt-1 text-amber-800 underline"
            onClick={() => {
              setInput('')
              validate('', true)
            }}
          >
            Remover cupom
          </button>
        </div>
      )}
    </div>
  )
}
