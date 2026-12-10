'use client'

export type CouponFormValue = {
  code: string
  influencerName: string
  contact: string
  commissionType: 'FIXED_PER_UNIT' | 'PERCENT'
  commissionValue: string
  discountType: 'NONE' | 'FIXED' | 'PERCENT'
  discountValue: string
  active: boolean
  startsAt: string
  expiresAt: string
  maxUses: string
}

export function emptyCouponForm(): CouponFormValue {
  return {
    code: '',
    influencerName: '',
    contact: '',
    commissionType: 'FIXED_PER_UNIT',
    commissionValue: '5',
    discountType: 'NONE',
    discountValue: '0',
    active: true,
    startsAt: '',
    expiresAt: '',
    maxUses: '',
  }
}

export function toDateTimeLocal(value?: string | null) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const pad = (part: number) => String(part).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function couponToForm(coupon: {
  code: string
  influencerName: string
  contact?: string | null
  commissionType: 'FIXED_PER_UNIT' | 'PERCENT'
  commissionValue: number
  discountType: 'NONE' | 'FIXED' | 'PERCENT'
  discountValue: number
  active: boolean
  startsAt?: string | null
  expiresAt?: string | null
  maxUses?: number | null
}): CouponFormValue {
  return {
    code: coupon.code,
    influencerName: coupon.influencerName,
    contact: coupon.contact || '',
    commissionType: coupon.commissionType,
    commissionValue: String(coupon.commissionValue),
    discountType: coupon.discountType,
    discountValue: String(coupon.discountValue ?? 0),
    active: coupon.active,
    startsAt: toDateTimeLocal(coupon.startsAt),
    expiresAt: toDateTimeLocal(coupon.expiresAt),
    maxUses: coupon.maxUses == null ? '' : String(coupon.maxUses),
  }
}

export function formToPayload(form: CouponFormValue) {
  return {
    code: form.code,
    influencerName: form.influencerName,
    contact: form.contact,
    commissionType: form.commissionType,
    commissionValue: form.commissionValue.replace(',', '.'),
    discountType: form.discountType,
    discountValue: form.discountType === 'NONE' ? 0 : form.discountValue.replace(',', '.'),
    active: form.active,
    startsAt: form.startsAt ? new Date(form.startsAt).toISOString() : '',
    expiresAt: form.expiresAt ? new Date(form.expiresAt).toISOString() : '',
    maxUses: form.maxUses,
  }
}

const inputClass =
  'w-full rounded-md border border-gray-300 px-3 py-2 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500'

export default function CouponForm({
  value,
  onChange,
  onSubmit,
  pending,
  submitLabel,
}: {
  value: CouponFormValue
  onChange: (value: CouponFormValue) => void
  onSubmit: () => void
  pending: boolean
  submitLabel: string
}) {
  function set<K extends keyof CouponFormValue>(key: K, next: CouponFormValue[K]) {
    onChange({ ...value, [key]: next })
  }

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit()
      }}
    >
      <p className="text-sm text-gray-600">
        Por padrão o cupom não dá desconto. A comissão já está no preço anunciado — por exemplo, uma peça de R$ 40
        fica a R$ 45 e R$ 5 são da influenciadora. O pagamento cai inteiro na conta Mercado Pago da loja. Você transfere
        a comissão por fora e marca como paga no relatório.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Código</label>
          <input
            required
            value={value.code}
            onChange={(event) => set('code', event.target.value.toUpperCase())}
            className={`${inputClass} uppercase`}
            placeholder="MARIA"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nome da influenciadora</label>
          <input
            required
            value={value.influencerName}
            onChange={(event) => set('influencerName', event.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Contato (opcional)</label>
          <input
            value={value.contact}
            onChange={(event) => set('contact', event.target.value)}
            className={inputClass}
            placeholder="WhatsApp ou e-mail"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Limite de usos (opcional)</label>
          <input
            value={value.maxUses}
            onChange={(event) => set('maxUses', event.target.value.replace(/\D/g, ''))}
            className={inputClass}
            placeholder="Sem limite"
            inputMode="numeric"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Comissão</label>
          <select
            value={value.commissionType}
            onChange={(event) => set('commissionType', event.target.value as CouponFormValue['commissionType'])}
            className={inputClass}
          >
            <option value="FIXED_PER_UNIT">Valor fixo por unidade (R$)</option>
            <option value="PERCENT">Percentual do subtotal</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {value.commissionType === 'PERCENT' ? 'Percentual da comissão' : 'Valor por unidade (R$)'}
          </label>
          <input
            required
            value={value.commissionValue}
            onChange={(event) => set('commissionValue', event.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Desconto para o cliente</label>
          <select
            value={value.discountType}
            onChange={(event) => set('discountType', event.target.value as CouponFormValue['discountType'])}
            className={inputClass}
          >
            <option value="NONE">Nenhum</option>
            <option value="FIXED">Valor fixo (R$ no subtotal)</option>
            <option value="PERCENT">Percentual do subtotal</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Valor do desconto</label>
          <input
            value={value.discountType === 'NONE' ? '0' : value.discountValue}
            disabled={value.discountType === 'NONE'}
            onChange={(event) => set('discountValue', event.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Começa em (opcional)</label>
          <input
            type="datetime-local"
            value={value.startsAt}
            onChange={(event) => set('startsAt', event.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Validade (opcional)</label>
          <input
            type="datetime-local"
            value={value.expiresAt}
            onChange={(event) => set('expiresAt', event.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-gray-700">
        <input
          type="checkbox"
          checked={value.active}
          onChange={(event) => set('active', event.target.checked)}
          className="text-amber-600 focus:ring-amber-500"
        />
        Cupom ativo
      </label>

      <button
        type="submit"
        disabled={pending}
        className="px-6 py-3 bg-amber-600 text-white rounded-lg hover:bg-amber-700 disabled:opacity-50"
      >
        {pending ? 'Salvando...' : submitLabel}
      </button>
    </form>
  )
}
