'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { formatPrice } from '@/lib/utils'
import toast from 'react-hot-toast'
import { QRCodeSVG } from 'qrcode.react'

function PIXPaymentContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const orderId = searchParams.get('orderId')
  const [loading, setLoading] = useState(true)
  const [paymentData, setPaymentData] = useState<{
    qrCode: string
    copyPasteCode: string
    amount: number
    expiresAt: string
    initPoint?: string
  } | null>(null)
  const [checkingPayment, setCheckingPayment] = useState(false)
  const [paymentConfirmed, setPaymentConfirmed] = useState(false)
  const [qrSize, setQrSize] = useState(256)

  useEffect(() => {
    if (!orderId) {
      router.push('/')
      return
    }
    generatePIXPayment()
    
    // Ajustar tamanho do QR Code baseado na largura da tela
    const updateQrSize = () => {
      if (typeof window !== 'undefined') {
        setQrSize(window.innerWidth < 640 ? 200 : 256)
      }
    }
    updateQrSize()
    window.addEventListener('resize', updateQrSize)
    return () => window.removeEventListener('resize', updateQrSize)
  }, [orderId, router])

  // Verificar status do pagamento automaticamente
  useEffect(() => {
    if (!orderId || !paymentData || paymentConfirmed) return

    let intervalId: NodeJS.Timeout | null = null

    const checkPaymentStatus = async () => {
      if (checkingPayment) return // Evitar múltiplas verificações simultâneas
      
      setCheckingPayment(true)
      try {
        const response = await fetch(`/api/payment/status?orderId=${orderId}`)
        const data = await response.json()

        if (data.paymentStatus === 'paid' || data.status === 'approved') {
          // Pagamento confirmado!
          setPaymentConfirmed(true)
          if (intervalId) {
            clearInterval(intervalId)
            intervalId = null
          }
          toast.success('✅ Pagamento confirmado! Redirecionando...')
          setTimeout(() => {
            router.push(`/checkout/sucesso?orderId=${orderId}&orderNumber=${data.orderNumber || ''}`)
          }, 2000)
        }
      } catch (error) {
        console.error('Erro ao verificar status do pagamento:', error)
      } finally {
        setCheckingPayment(false)
      }
    }

    // Aguardar 10 segundos antes da primeira verificação (dar tempo para o pagamento)
    const initialTimeout = setTimeout(() => {
      // Verificar imediatamente e depois a cada 5 segundos
      checkPaymentStatus()
      intervalId = setInterval(checkPaymentStatus, 5000) // Verifica a cada 5 segundos
    }, 10000) // Aguardar 10 segundos antes de começar a verificar

    return () => {
      clearTimeout(initialTimeout)
      if (intervalId) {
        clearInterval(intervalId)
      }
    }
  }, [orderId, paymentData, paymentConfirmed, checkingPayment, router])

  const generatePIXPayment = async () => {
    try {
      // Primeiro, buscar dados do pedido para obter o valor
      const orderResponse = await fetch(`/api/orders/${orderId}`)
      let orderAmount = 0
      
      if (orderResponse.ok) {
        const order = await orderResponse.json()
        orderAmount = order.total || 0
      }

      const response = await fetch('/api/payment/mercadopago', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, paymentMethod: 'pix' }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Erro ao gerar pagamento PIX')
      }

      const data = await response.json()
      
      // Se não tiver QR code direto, usar init_point para redirecionar
      if (!data.qr_code && data.init_point) {
        // Redirecionar para página do Mercado Pago
        window.location.href = data.init_point
        return
      }

      setPaymentData({
        qrCode: data.qr_code || data.copy_paste || '',
        copyPasteCode: data.copy_paste || data.qr_code || '',
        amount: orderAmount,
        expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
        initPoint: data.init_point,
      })
    } catch (error: any) {
      toast.error(error.message || 'Erro ao gerar pagamento')
      router.push('/checkout')
    } finally {
      setLoading(false)
    }
  }

  const handleCopyPIXCode = () => {
    if (paymentData?.copyPasteCode) {
      navigator.clipboard.writeText(paymentData.copyPasteCode)
      toast.success('Código PIX copiado!')
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">Gerando pagamento PIX...</div>
      </div>
    )
  }

  if (!paymentData) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">
          <p className="text-red-600 mb-4">Erro ao gerar pagamento</p>
          <Link href="/checkout" className="text-amber-600 hover:text-amber-700">
            Voltar ao checkout
          </Link>
        </div>
      </div>
    )
  }

  const expiresAt = new Date(paymentData.expiresAt)
  const now = new Date()
  const minutesLeft = Math.max(0, Math.floor((expiresAt.getTime() - now.getTime()) / 60000))

  return (
    <div className="container mx-auto px-4 py-8 sm:py-16">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Pagamento via PIX</h1>
          <p className="text-gray-600">
            Escaneie o QR Code ou copie o código para pagar
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-4 sm:p-6 lg:p-8 mb-6">
          <div className="text-center mb-6">
            <p className="text-3xl font-bold text-amber-600 mb-2">
              {formatPrice(paymentData.amount)}
            </p>
            <p className="text-sm text-gray-600">
              Código válido por mais {minutesLeft} minutos
            </p>
          </div>

          {/* QR Code */}
          {paymentData.qrCode && (
            <div className="flex justify-center mb-6">
              <div className="bg-white p-2 sm:p-4 rounded-lg border-2 border-gray-200">
                <QRCodeSVG
                  value={paymentData.qrCode}
                  size={qrSize}
                  level="H"
                  includeMargin={true}
                />
              </div>
            </div>
          )}

          {/* Botão para pagar no Mercado Pago (caso QR Code não esteja disponível) */}
          {paymentData.initPoint && !paymentData.qrCode && (
            <div className="flex justify-center mb-6">
              <a
                href={paymentData.initPoint}
                target="_blank"
                rel="noopener noreferrer"
                className="px-8 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold text-lg"
              >
                Pagar com PIX no Mercado Pago
              </a>
            </div>
          )}

          {/* Código PIX para copiar */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Código PIX (Copiar e Colar):
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={paymentData.copyPasteCode}
                className="flex-1 px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg bg-gray-50 text-xs sm:text-sm font-mono break-all"
              />
              <button
                onClick={handleCopyPIXCode}
                className="px-4 sm:px-6 py-2 sm:py-3 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors font-semibold whitespace-nowrap text-sm sm:text-base"
              >
                Copiar
              </button>
            </div>
          </div>

          {/* Instruções */}
          <div className="bg-amber-50 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-gray-900 mb-2">Como pagar:</h3>
            <ol className="list-decimal list-inside space-y-2 text-sm text-gray-700">
              <li>Abra o app do seu banco</li>
              <li>Escolha a opção PIX</li>
              <li>Escaneie o QR Code ou cole o código copiado</li>
              <li>Confirme o pagamento</li>
              <li>Aguarde a confirmação automática (verificamos a cada 5 segundos)</li>
            </ol>
          </div>

          {/* Indicador de verificação automática */}
          {!paymentConfirmed && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                <div>
                  <p className="text-sm font-medium text-blue-900">
                    Verificando pagamento automaticamente...
                  </p>
                  <p className="text-xs text-blue-700 mt-1">
                    Você será redirecionado automaticamente quando o pagamento for confirmado
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Mensagem de pagamento confirmado */}
          {paymentConfirmed && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
              <div className="flex items-center gap-3">
                <svg className="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <div>
                  <p className="text-sm font-medium text-green-900">
                    Pagamento confirmado!
                  </p>
                  <p className="text-xs text-green-700 mt-1">
                    Redirecionando para a página de confirmação...
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="text-center">
            <p className="text-sm text-gray-600 mb-4">
              Após o pagamento, você receberá um email de confirmação
            </p>
            <Link
              href="/minha-conta/pedidos"
              className="text-amber-600 hover:text-amber-700 font-medium"
            >
              Ver meus pedidos
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function PIXPaymentPage() {
  return (
    <Suspense fallback={
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">Carregando...</div>
      </div>
    }>
      <PIXPaymentContent />
    </Suspense>
  )
}

