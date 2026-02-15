'use client'

import { Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'

function CheckoutFailureContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const orderId = searchParams.get('orderId')

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-2xl mx-auto text-center">
        <div className="mb-8">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 mb-4">
            <svg
              className="h-8 w-8 text-red-600"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Pagamento Não Aprovado</h1>
          <p className="text-gray-600">
            Infelizmente, não foi possível processar o pagamento.
          </p>
        </div>

        <div className="bg-white rounded-lg shadow p-8 mb-8 text-left">
          <h2 className="text-xl font-bold text-gray-900 mb-4">O que pode ter acontecido?</h2>
          
          <ul className="space-y-3 text-gray-700">
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>Dados do cartão incorretos</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>Saldo insuficiente ou limite excedido</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>Cartão bloqueado ou vencido</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>Problemas temporários com o gateway de pagamento</span>
            </li>
          </ul>
        </div>

        <div className="bg-blue-50 rounded-lg p-6 mb-8">
          <h3 className="font-semibold text-blue-900 mb-2">O que fazer agora?</h3>
          <p className="text-blue-800 text-sm">
            Você pode tentar novamente ou escolher outro método de pagamento. 
            Se o problema persistir, entre em contato conosco.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/checkout"
            className="px-6 py-3 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors font-semibold"
          >
            Tentar Novamente
          </Link>
          <Link
            href="/carrinho"
            className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-semibold"
          >
            Voltar ao Carrinho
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

export default function CheckoutFailurePage() {
  return (
    <Suspense fallback={
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">Carregando...</div>
      </div>
    }>
      <CheckoutFailureContent />
    </Suspense>
  )
}




