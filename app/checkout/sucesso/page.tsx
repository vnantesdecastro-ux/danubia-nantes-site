'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { formatPrice } from '@/lib/utils'

function CheckoutSuccessContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const orderId = searchParams.get('orderId') || searchParams.get('external_reference')
  const paymentId = searchParams.get('payment_id')
  const status = searchParams.get('status')
  const [order, setOrder] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!orderId) {
      router.push('/')
      return
    }

    // Buscar dados do pedido
    const fetchOrder = async () => {
      try {
        let response = await fetch(`/api/orders/my-orders/${orderId}`, { credentials: 'include' })
        if (response.status === 401) {
          response = await fetch(`/api/orders/${orderId}`, { credentials: 'include' })
        }
        if (response.ok) {
          const data = await response.json()
          setOrder(data)
        }
      } catch (error) {
        console.error('Erro ao buscar pedido:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchOrder()
  }, [orderId, router])

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">Carregando...</div>
      </div>
    )
  }

  const isPaymentApproved = status === 'approved' || paymentId || order?.paymentStatus === 'paid'

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-2xl mx-auto text-center">
        <div className="mb-8">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 mb-4">
            <svg
              className="h-8 w-8 text-green-600"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {isPaymentApproved ? 'Pagamento Confirmado!' : 'Pedido Recebido!'}
          </h1>
          <p className="text-gray-600">
            {order?.orderNumber 
              ? `Seu pedido #${order.orderNumber} foi recebido com sucesso.`
              : 'Seu pedido foi recebido com sucesso.'}
          </p>
          {isPaymentApproved && (
            <p className="text-green-600 font-semibold mt-2">
              ✅ Pagamento aprovado e confirmado!
            </p>
          )}
        </div>

        {order && (
          <div className="bg-white rounded-lg shadow p-8 mb-8 text-left">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Detalhes do Pedido</h2>
            
            <div className="space-y-3 mb-4">
              <div className="flex justify-between">
                <span className="text-gray-600">Número do Pedido:</span>
                <span className="font-semibold text-gray-900">#{order.orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Status do Pagamento:</span>
                <span className={`font-semibold ${order.paymentStatus === 'paid' ? 'text-green-600' : 'text-yellow-600'}`}>
                  {order.paymentStatus === 'paid' ? 'Pago' : 'Pendente'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Valor Total:</span>
                <span className="font-bold text-amber-600 text-lg">{formatPrice(order.total)}</span>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg shadow p-8 mb-8 text-left">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Próximos Passos</h2>
          
          <div className="space-y-4">
            {isPaymentApproved ? (
              <>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">✅ Pagamento Confirmado</h3>
                  <p className="text-gray-600 text-sm">
                    Seu pagamento foi aprovado com sucesso. O pedido será processado em breve.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">📦 Processamento</h3>
                  <p className="text-gray-600 text-sm">
                    Assim que o pedido for preparado e enviado, você receberá o código de rastreamento.
                  </p>
                </div>
              </>
            ) : (
              <>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">⏳ Aguardando Confirmação</h3>
                  <p className="text-gray-600 text-sm">
                    Seu pagamento está sendo processado. Você receberá uma confirmação em breve.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">📧 Notificação</h3>
                  <p className="text-gray-600 text-sm">
                    Você receberá um email assim que o pagamento for confirmado.
                  </p>
                </div>
              </>
            )}
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">🚚 Envio</h3>
              <p className="text-gray-600 text-sm">
                Quando o pedido for enviado, você receberá o código de rastreamento.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/loja"
            className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-semibold"
          >
            Continuar Comprando
          </Link>
          <Link
            href="/minha-conta/pedidos"
            className="px-6 py-3 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors font-semibold"
          >
            Ver Meus Pedidos
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">Carregando...</div>
      </div>
    }>
      <CheckoutSuccessContent />
    </Suspense>
  )
}

