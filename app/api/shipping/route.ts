import { NextResponse } from 'next/server'
import { calcularPrecoPrazo } from 'correios-brasil'
import {
  estimateShippingOptions,
  getOriginCep,
  isSameCityDelivery,
  localShippingOptions,
  mapCorreiosOptions,
} from '@/lib/shipping'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  try {
    const { cepDestino, peso, comprimento, altura, largura } = await request.json()
    const cepFormatado = String(cepDestino || '').replace(/\D/g, '')

    if (cepFormatado.length !== 8) {
      return NextResponse.json({ error: 'CEP inválido' }, { status: 400 })
    }

    if (await isSameCityDelivery(cepFormatado)) {
      return NextResponse.json({
        opcoes: localShippingOptions('Foz do Iguaçu'),
        aviso: null,
      })
    }

    const cepOrigem = getOriginCep()

    try {
      const resultado = await calcularPrecoPrazo({
        sCepOrigem: cepOrigem,
        sCepDestino: cepFormatado,
        nVlPeso: String(peso || 0.5),
        nCdFormato: '1',
        nVlComprimento: String(comprimento || 20),
        nVlAltura: String(altura || 10),
        nVlLargura: String(largura || 20),
        nCdServico: ['04510', '04014'],
        nVlDiametro: '0',
      })

      const opcoes = mapCorreiosOptions(resultado)
      if (opcoes.length > 0) {
        return NextResponse.json({ opcoes, aviso: null })
      }
    } catch (error) {
      console.error('Erro ao consultar Correios:', error)
    }

    return NextResponse.json({
      opcoes: estimateShippingOptions(cepFormatado),
      aviso: 'Correios indisponível no momento. Frete estimado.',
    })
  } catch {
    return NextResponse.json({ error: 'Erro ao calcular frete' }, { status: 500 })
  }
}
