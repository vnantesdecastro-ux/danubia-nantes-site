import { NextResponse } from 'next/server'
import { calcularPrecoPrazo } from 'correios-brasil'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  try {
    const { cepDestino, peso, comprimento, altura, largura } = await request.json()

    if (!cepDestino) {
      return NextResponse.json({ error: 'CEP de destino é obrigatório' }, { status: 400 })
    }

    const cepFormatado = String(cepDestino).replace(/\D/g, '')
    if (cepFormatado.length !== 8) {
      return NextResponse.json({ error: 'CEP inválido' }, { status: 400 })
    }

    const cepOrigem = (process.env.CORREIOS_CEP_ORIGEM || '').replace(/\D/g, '')
    if (cepOrigem.length !== 8) {
      return NextResponse.json(
        {
          opcoes: [
            { codigo: '04014', nome: 'PAC', valor: 15, prazo: 10, valorFormatado: '15,00', estimativa: true },
            { codigo: '04510', nome: 'SEDEX', valor: 25, prazo: 5, valorFormatado: '25,00', estimativa: true },
          ],
          aviso: 'CEP de origem não configurado. Valores de frete são estimativa.',
        },
        { status: 200 }
      )
    }

    try {
      const resultado = await calcularPrecoPrazo({
        sCepOrigem: cepOrigem,
        sCepDestino: cepFormatado,
        nVlPeso: String(peso || 1),
        nCdFormato: '1',
        nVlComprimento: String(comprimento || 20),
        nVlAltura: String(altura || 10),
        nVlLargura: String(largura || 20),
        nCdServico: ['04014', '04510'],
        nVlDiametro: '0',
      })

      const opcoes = resultado.map((item: any) => ({
        codigo: item.Codigo,
        nome: item.Codigo === '04014' ? 'PAC' : item.Codigo === '04510' ? 'SEDEX' : item.Codigo,
        valor: parseFloat(String(item.Valor).replace(',', '.')),
        prazo: parseInt(item.PrazoEntrega, 10),
        valorFormatado: item.Valor,
        estimativa: false,
      }))

      return NextResponse.json({ opcoes })
    } catch (error) {
      console.error('Erro ao calcular frete:', error)
      return NextResponse.json({
        opcoes: [
          { codigo: '04014', nome: 'PAC', valor: 15, prazo: 10, valorFormatado: '15,00', estimativa: true },
          { codigo: '04510', nome: 'SEDEX', valor: 25, prazo: 5, valorFormatado: '25,00', estimativa: true },
        ],
        aviso: 'Não foi possível consultar os Correios. Exibindo estimativa.',
      })
    }
  } catch {
    return NextResponse.json({ error: 'Erro ao calcular frete' }, { status: 500 })
  }
}
