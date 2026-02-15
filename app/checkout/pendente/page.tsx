'use client'

import { Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'

function CheckoutPendingContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const orderId = searchParams.get('orderId')
  const orderNumber = searchParams.get('orderNumber')

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-2xl mx-auto text-center">
        <div className="mb-8">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-yellow-100 mb-4">
            <svg
              className="h-8 w-8 text-yellow-600 animate-spin"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Pagamento em Análise</h1>
          <p className="text-gray-600">
            {orderNumber && `Pedido #${orderNumber} - `}
            Seu pagamento está sendo processado.
          </p>
        </div>

        <div className="bg-white rounded-lg shadow p-8 mb-8 text-left">
          <h2 className="text-xl font-bold text-gray-900 mb-4">O que está acontecendo?</h2>
          
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">1. Processamento</h3>
              <p className="text-gray-600 text-sm">
                Seu pagamento foi recebido e está sendo analisado pela operadora do cartão.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-2">2. Confirmação</h3>
              <p className="text-gray-600 text-sm">
                Geralmente leva alguns minutos, mas pode levar até 24 horas em alguns casos.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-2">3. Notificação</h3>
              <p className="text-gray-600 text-sm">
                Você receberá um email assim que o pagamento for confirmado.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-yellow-50 rounded-lg p-6 mb-8">
          <h3 className="font-semibold text-yellow-900 mb-2">Importante</h3>
          <p className="text-yellow-800 text-sm">
            Não finalize outro pedido enquanto este estiver pendente. 
            O pedido só será processado após a confirmação do pagamento.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/minha-conta/pedidos"
            className="px-6 py-3 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors font-semibold"
          >
            Ver Meus Pedidos
          </Link>
          <Link
            href="/produtos"
            className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-semibold"
          >
            Continuar Comprando
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function CheckoutPendingPage() {
  return (
    <Suspense fallback={
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">Carregando...</div>
      </div>
    }>
      <CheckoutPendingContent />
    </Suspense>
  )
}




