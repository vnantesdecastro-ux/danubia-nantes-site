import { NextResponse } from 'next/server'
import { calcularPrecoPrazo } from 'correios-brasil'

export async function POST(request: Request) {
  try {
    const { cepDestino, peso, comprimento, altura, largura } = await request.json()

    if (!cepDestino) {
      return NextResponse.json(
        { error: 'CEP de destino é obrigatório' },
        { status: 400 }
      )
    }

    // Formatar CEP (remover caracteres não numéricos)
    const cepFormatado = cepDestino.replace(/\D/g, '')

    if (cepFormatado.length !== 8) {
      return NextResponse.json(
        { error: 'CEP inválido' },
        { status: 400 }
      )
    }

    // Configurações padrão
    const cepOrigem = process.env.CORREIOS_CEP_ORIGEM || '00000000'
    const pesoKg = peso || 1 // Peso padrão em kg
    const dimensoes = {
      comprimento: comprimento || 20,
      altura: altura || 10,
      largura: largura || 20,
    }

    // Serviços dos Correios
    const servicos = ['04014', '04510'] // PAC e SEDEX

    try {
      const resultado = await calcularPrecoPrazo({
        sCepOrigem: cepOrigem,
        sCepDestino: cepFormatado,
        nVlPeso: pesoKg.toString(),
        nCdFormato: '1', // Caixa/pacote
        nVlComprimento: dimensoes.comprimento.toString(),
        nVlAltura: dimensoes.altura.toString(),
        nVlLargura: dimensoes.largura.toString(),
        nCdServico: servicos,
        nVlDiametro: '0',
      })

      // Formatar resposta
      const opcoes = resultado.map((item: any) => ({
        codigo: item.Codigo,
        nome: item.Codigo === '04014' ? 'PAC' : item.Codigo === '04510' ? 'SEDEX' : item.Codigo,
        valor: parseFloat(item.Valor.replace(',', '.')),
        prazo: parseInt(item.PrazoEntrega),
        valorFormatado: item.Valor,
      }))

      return NextResponse.json({ opcoes })
    } catch (error: any) {
      console.error('Erro ao calcular frete:', error)
      
      // Retornar valores estimados em caso de erro
      return NextResponse.json({
        opcoes: [
          {
            codigo: '04014',
            nome: 'PAC',
            valor: 15.00,
            prazo: 10,
            valorFormatado: '15,00',
            estimativa: true,
          },
          {
            codigo: '04510',
            nome: 'SEDEX',
            valor: 25.00,
            prazo: 5,
            valorFormatado: '25,00',
            estimativa: true,
          },
        ],
      })
    }
  } catch (error) {
    console.error('Error calculating shipping:', error)
    return NextResponse.json(
      { error: 'Erro ao calcular frete' },
      { status: 500 }
    )
  }
}




