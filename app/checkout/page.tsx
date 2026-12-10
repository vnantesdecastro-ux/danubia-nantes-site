'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { useCartStore } from '@/store/cart-store'
import { formatPrice } from '@/lib/utils'
import { getAuthToken } from '@/lib/auth-client'
import CouponField, { type AppliedCoupon } from '@/components/CouponField'

interface ShippingOption {
  codigo: string
  nome: string
  valor: number
  prazo: number
  estimativa?: boolean
}

export default function CheckoutPage() {
  const router = useRouter()
  const { items, getTotal, clearCart } = useCartStore()
  const [loading, setLoading] = useState(false)
  const [calculatingShipping, setCalculatingShipping] = useState(false)
  const [isClient, setIsClient] = useState(false)

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    zipCode: '',
    street: '',
    number: '',
    complement: '',
    neighborhood: '',
    city: '',
    state: '',
  })

  const [shippingOptions, setShippingOptions] = useState<ShippingOption[]>([])
  const [selectedShipping, setSelectedShipping] = useState<ShippingOption | null>(null)
  const [paymentMethod, setPaymentMethod] = useState<'pix' | 'credit_card' | 'debit_card'>('pix')
  const [loadingCep, setLoadingCep] = useState(false)
  const [couponReady, setCouponReady] = useState(false)
  const [coupon, setCoupon] = useState<AppliedCoupon | null>(null)

  useEffect(() => {
    setIsClient(true)
    if (items.length === 0) {
      router.push('/loja')
    }
  }, [items, router])

  // Buscar endereço pelo CEP automaticamente
  const handleCepBlur = async () => {
    const cep = formData.zipCode.replace(/\D/g, '')
    
    if (cep.length !== 8) {
      return
    }

    setLoadingCep(true)
    try {
      const response = await fetch(`/api/cep?cep=${cep}`)
      
      if (response.ok) {
        const data = await response.json()
        
        if (data.street) {
          setFormData((prev) => ({
            ...prev,
            street: data.street || '',
            neighborhood: data.neighborhood || '',
            city: data.city || '',
            state: data.state || '',
            zipCode: data.zipCode || cep,
          }))

          toast.success('Endereço encontrado!')
          
          if (data.street && data.city && data.state && items.length > 0) {
            setTimeout(() => {
              handleCalculateShippingAuto()
            }, 800)
          }
        }
      } else {
        const errorData = await response.json().catch(() => ({}))
        toast.error(errorData.error || 'CEP não encontrado')
      }
    } catch (error) {
      console.error('Error fetching CEP:', error)
      toast.error('Erro ao buscar CEP')
    } finally {
      setLoadingCep(false)
    }
  }

  const handleCalculateShippingAuto = async () => {
    const cep = formData.zipCode.replace(/\D/g, '')
    
    if (cep.length !== 8 || !formData.city || !formData.state) {
      return
    }

    setCalculatingShipping(true)
    try {
      const totalWeight = items.reduce((acc, item) => acc + 0.3 * item.quantity, 0)

      const response = await fetch('/api/shipping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cepDestino: cep,
          peso: totalWeight,
          comprimento: 20,
          altura: 10,
          largura: 20,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        const opcoes = data.opcoes || data || []
        setShippingOptions(opcoes)

        if (opcoes.length > 0) {
          setSelectedShipping(opcoes[0])
          toast.success(data.aviso ? 'Frete estimado (Correios indisponível)' : 'Frete calculado automaticamente!')
        }
      }
    } catch (error: any) {
      console.error('Error calculating shipping:', error)
    } finally {
      setCalculatingShipping(false)
    }
  }

  const handleCalculateShipping = async () => {
    if (!formData.zipCode || formData.zipCode.replace(/\D/g, '').length !== 8) {
      toast.error('CEP inválido')
      return
    }

    setCalculatingShipping(true)
    try {
      const totalWeight = items.reduce((sum, item) => sum + 0.3 * item.quantity, 0)

      const response = await fetch('/api/shipping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cepDestino: formData.zipCode.replace(/\D/g, ''),
          peso: totalWeight,
          comprimento: 20,
          altura: 10,
          largura: 20,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setShippingOptions(data.opcoes || [])
        if (data.opcoes && data.opcoes.length > 0) {
          setSelectedShipping(data.opcoes[0])
        }
      } else {
        toast.error('Erro ao calcular frete')
      }
    } catch (error) {
      toast.error('Erro ao calcular frete')
    } finally {
      setCalculatingShipping(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    if (!selectedShipping) {
      toast.error('Selecione uma opção de frete')
      setLoading(false)
      return
    }

    try {
      const cartSubtotal = getTotal()
      const subtotal = coupon?.serverSubtotal ?? cartSubtotal
      const discount = coupon?.discountAmount || 0
      const shipping = selectedShipping.valor
      const total = Math.round((subtotal - discount + shipping) * 100) / 100

      const token = getAuthToken()
      const headers: Record<string, string> = { 'Content-Type': 'application/json' }
      if (token) {
        headers['Authorization'] = `Bearer ${token}`
      }

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          items: items.map((item) => ({
            id: item.id,
            name: item.name,
            quantity: item.quantity,
            price: item.price,
          })),
          address: {
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            street: formData.street,
            number: formData.number,
            complement: formData.complement || '',
            neighborhood: formData.neighborhood,
            city: formData.city,
            state: formData.state,
            zipCode: formData.zipCode.replace(/\D/g, ''),
            label: 'Entrega',
          },
          paymentMethod,
          shipping,
          shippingMethod: selectedShipping.codigo,
          subtotal,
          total,
          ...(couponReady ? { couponCode: coupon?.code || '' } : {}),
        }),
      })

      let data
      try {
        data = await response.json()
      } catch (e) {
        const text = await response.text()
        console.error('Erro ao criar pedido - resposta não é JSON:', text)
        throw new Error(`Erro ao criar pedido: ${response.status} ${response.statusText}`)
      }

      if (!response.ok) {
        let errorMessage = `Erro ${response.status}: ${response.statusText}`
        if (data) {
          if (typeof data === 'string') {
            errorMessage = data
          } else if (data && typeof data === 'object') {
            errorMessage = data.error || data.details || data.message || errorMessage
          }
        }
        
        console.error('Erro ao criar pedido:', {
          status: response.status,
          statusText: response.statusText,
          errorMessage: errorMessage,
          data: data
        })
        
        throw new Error(errorMessage)
      }

      // Não limpar carrinho ainda - só após pagamento confirmado
      // clearCart()

      if (paymentMethod === 'pix') {
        router.push(`/checkout/pix?orderId=${data.orderId}`)
        return
      } else if (paymentMethod === 'credit_card' || paymentMethod === 'debit_card') {
        // Criar pagamento no Mercado Pago e redirecionar
        try {
          console.log('Criando pagamento no Mercado Pago para pedido:', data.orderId)
          
          const paymentResponse = await fetch('/api/payment/mercadopago', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ orderId: data.orderId, paymentMethod: paymentMethod }),
          })
          
          console.log('Resposta do Mercado Pago:', paymentResponse.status, paymentResponse.statusText)
          
          if (!paymentResponse.ok) {
            const errorText = await paymentResponse.text()
            let errorData
            try {
              errorData = JSON.parse(errorText)
            } catch {
              errorData = { error: errorText }
            }
            console.error('Erro ao criar pagamento:', errorData)
            toast.error(errorData.error || 'Erro ao criar pagamento')
            router.push(`/minha-conta/pedidos/${data.orderId}`)
            return
          }

          const paymentData = await paymentResponse.json()
          console.log('Dados do pagamento recebidos:', paymentData)
          
          if (!paymentData.init_point) {
            console.error('init_point não retornado:', paymentData)
            toast.error('Erro ao obter link de pagamento')
            router.push(`/minha-conta/pedidos/${data.orderId}`)
            return
          }

          console.log('Redirecionando para:', paymentData.init_point)
          toast.success('Redirecionando para o pagamento...', { duration: 2000 })
          
          // Pequeno delay para garantir que o toast seja exibido
          setTimeout(() => {
            window.location.href = paymentData.init_point
          }, 500)
        } catch (error: any) {
          console.error('Erro ao criar pagamento:', error)
          toast.error(`Erro ao processar pagamento: ${error.message || 'Erro desconhecido'}`)
          router.push(`/minha-conta/pedidos/${data.orderId}`)
        }
        return
      } else {
        router.push(`/checkout/sucesso?orderId=${data.orderId}&orderNumber=${data.orderNumber}`)
        return
      }
    } catch (error: any) {
      toast.error(error.message || 'Erro ao finalizar pedido')
    } finally {
      setLoading(false)
    }
  }

  if (!isClient) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">Carregando...</div>
      </div>
    )
  }

  const cartSubtotal = getTotal()
  const subtotal = coupon?.serverSubtotal ?? cartSubtotal
  const discount = coupon?.discountAmount || 0
  const shipping = selectedShipping?.valor || 0
  const total = Math.round((subtotal - discount + shipping) * 100) / 100
  const priceAdjusted = coupon?.serverSubtotal != null && Math.abs(coupon.serverSubtotal - cartSubtotal) > 0.009

  return (
    <div className="container mx-auto px-4 py-4 sm:py-8">
      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6 sm:mb-8">Finalizar Compra</h1>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          {/* Formulário */}
          <div className="lg:col-span-2 space-y-8">
            {/* Dados Pessoais */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Dados Pessoais</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nome Completo *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full rounded-md border border-gray-300 px-3 py-3 sm:py-2 text-base focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full rounded-md border border-gray-300 px-3 py-3 sm:py-2 text-base focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Telefone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="(11) 99999-9999"
                    className="w-full rounded-md border border-gray-300 px-3 py-3 sm:py-2 text-base focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>
            </div>

            {/* Endereço */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Endereço de Entrega</h2>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  CEP *
                </label>
                <div className="flex flex-col gap-2 min-[420px]:flex-row">
                  <input
                    type="text"
                    required
                    maxLength={9}
                    value={formData.zipCode}
                    onChange={(e) => {
                      let value = e.target.value.replace(/\D/g, '')
                      if (value.length > 5) {
                        value = value.slice(0, 5) + '-' + value.slice(5, 8)
                      }
                      setFormData({ ...formData, zipCode: value })
                    }}
                    onBlur={handleCepBlur}
                    placeholder="00000-000"
                    className="min-w-0 flex-1 rounded-md border border-gray-300 px-3 py-2 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    disabled={loadingCep}
                  />
                  <button
                    type="button"
                    onClick={handleCalculateShipping}
                    disabled={calculatingShipping || formData.zipCode.replace(/\D/g, '').length !== 8}
                    className="shrink-0 px-4 py-3 sm:py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-base"
                  >
                    {calculatingShipping ? 'Calculando...' : 'Calcular Frete'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Rua/Logradouro *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.street}
                    onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                    className="w-full rounded-md border border-gray-300 px-3 py-3 sm:py-2 text-base focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    disabled={loadingCep}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Número *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.number}
                    onChange={(e) => setFormData({ ...formData, number: e.target.value })}
                    className="w-full rounded-md border border-gray-300 px-3 py-3 sm:py-2 text-base focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Complemento
                  </label>
                  <input
                    type="text"
                    value={formData.complement}
                    onChange={(e) => setFormData({ ...formData, complement: e.target.value })}
                    className="w-full rounded-md border border-gray-300 px-3 py-3 sm:py-2 text-base focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Bairro *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.neighborhood}
                    onChange={(e) => setFormData({ ...formData, neighborhood: e.target.value })}
                    className="w-full rounded-md border border-gray-300 px-3 py-3 sm:py-2 text-base focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    disabled={loadingCep}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cidade *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full rounded-md border border-gray-300 px-3 py-3 sm:py-2 text-base focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    disabled={loadingCep}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Estado (UF) *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={2}
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value.toUpperCase() })}
                    placeholder="SP"
                    className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500 uppercase"
                    disabled={loadingCep}
                  />
                </div>
              </div>
            </div>

            {/* Frete */}
            {shippingOptions.length > 0 && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Opções de Frete</h2>
                <div className="space-y-3">
                  {shippingOptions.map((option) => (
                    <label
                      key={option.codigo}
                      className={`flex items-center justify-between p-4 border-2 rounded-lg cursor-pointer ${
                        selectedShipping?.codigo === option.codigo
                          ? 'border-amber-600 bg-amber-50'
                          : 'border-gray-200'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <input
                          type="radio"
                          name="shipping"
                          value={option.codigo}
                          checked={selectedShipping?.codigo === option.codigo}
                          onChange={() => setSelectedShipping(option)}
                          className="text-amber-600 focus:ring-amber-500"
                        />
                        <div>
                          <p className="font-semibold text-gray-900">{option.nome}</p>
                          <p className="text-sm text-gray-600">
                            {option.prazo <= 0
                              ? 'Retirada no ateliê, em Foz do Iguaçu'
                              : option.prazo === 1
                                ? 'Entrega em até 1 dia útil'
                                : `Entrega em até ${option.prazo} dias úteis`}
                            {option.estimativa ? ' (estimativa)' : ''}
                          </p>
                        </div>
                      </div>
                      <p className="font-bold text-gray-900">{formatPrice(option.valor)}</p>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Método de Pagamento */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Método de Pagamento</h2>
              <div className="space-y-3">
                <label
                  className={`flex items-center p-4 border-2 rounded-lg cursor-pointer ${
                    paymentMethod === 'pix'
                      ? 'border-amber-600 bg-amber-50'
                      : 'border-gray-200'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="pix"
                    checked={paymentMethod === 'pix'}
                    onChange={() => setPaymentMethod('pix')}
                    className="text-amber-600 focus:ring-amber-500"
                  />
                  <div className="ml-4">
                    <p className="font-semibold text-gray-900">PIX</p>
                    <p className="text-sm text-gray-600">Aprovação imediata</p>
                  </div>
                </label>

                <label
                  className={`flex items-center p-4 border-2 rounded-lg cursor-pointer ${
                    paymentMethod === 'credit_card'
                      ? 'border-amber-600 bg-amber-50'
                      : 'border-gray-200'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="credit_card"
                    checked={paymentMethod === 'credit_card'}
                    onChange={() => setPaymentMethod('credit_card')}
                    className="text-amber-600 focus:ring-amber-500"
                  />
                  <div className="ml-4">
                    <p className="font-semibold text-gray-900">Cartão de Crédito</p>
                    <p className="text-sm text-gray-600">Parcelamento disponível</p>
                  </div>
                </label>

                <label
                  className={`flex items-center p-4 border-2 rounded-lg cursor-pointer ${
                    paymentMethod === 'debit_card'
                      ? 'border-amber-600 bg-amber-50'
                      : 'border-gray-200'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="debit_card"
                    checked={paymentMethod === 'debit_card'}
                    onChange={() => setPaymentMethod('debit_card')}
                    className="text-amber-600 focus:ring-amber-500"
                  />
                  <div className="ml-4">
                    <p className="font-semibold text-gray-900">Cartão de Débito</p>
                    <p className="text-sm text-gray-600">Aprovação imediata</p>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Resumo */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6 sticky top-4">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Resumo do Pedido</h2>

              {isClient && (
                <CouponField
                  items={items.map((item) => ({ id: item.id, quantity: item.quantity }))}
                  onChange={({ ready, coupon: next }) => {
                    setCouponReady(ready)
                    setCoupon(next)
                  }}
                />
              )}

              {isClient && (
                <>
                  <div className="space-y-4 mb-6">
                    {items.length > 0 ? (
                      items.map((item) => (
                        <div key={item.id} className="flex justify-between text-sm">
                          <span className="text-gray-600">
                            {item.name} x {item.quantity}
                          </span>
                          <span className="text-gray-900">{formatPrice(item.price * item.quantity)}</span>
                        </div>
                      ))
                    ) : (
                      <div className="text-gray-500 text-sm">Nenhum item no carrinho</div>
                    )}
                  </div>

                  <div className="space-y-2 border-t pt-4 mb-6">
                    <div className="flex justify-between text-gray-600">
                      <span>Subtotal</span>
                      <span>{formatPrice(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Frete</span>
                      <span>{selectedShipping ? formatPrice(shipping) : 'Não calculado'}</span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between text-green-700">
                        <span>Desconto</span>
                        <span>- {formatPrice(discount)}</span>
                      </div>
                    )}
                    {priceAdjusted && (
                      <p className="text-xs text-gray-500">O subtotal foi conferido com os preços atuais dos produtos.</p>
                    )}
                    <div className="flex justify-between text-lg font-bold text-gray-900 border-t pt-2">
                      <span>Total</span>
                      <span>{formatPrice(total)}</span>
                    </div>
                  </div>
                </>
              )}

              {!isClient && (
                <div className="space-y-4 mb-6">
                  <div className="text-gray-500 text-sm">Carregando...</div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !selectedShipping}
                className="w-full rounded-lg bg-amber-600 px-6 py-3 text-white font-semibold text-lg transition-colors hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Processando...' : 'Finalizar Pedido'}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
