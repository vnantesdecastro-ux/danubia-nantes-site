import { NextResponse } from 'next/server'
import { rastrearEncomendas } from 'correios-brasil'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const trackingCode = searchParams.get('code')

    if (!trackingCode) {
      return NextResponse.json(
        { error: 'Código de rastreamento é obrigatório' },
        { status: 400 }
      )
    }

    // Buscar rastreamento nos Correios
    const codes = [trackingCode.trim().toUpperCase()]
    
    try {
      const result = await rastrearEncomendas(codes)
      
      // A resposta é um array de arrays: [[{codObjeto, eventos, ...}]]
      if (Array.isArray(result) && result.length > 0 && Array.isArray(result[0]) && result[0].length > 0) {
        const tracking = result[0][0] // Primeiro array, primeiro objeto
        
        // Os eventos estão em 'eventos' e precisam ser formatados
        const eventos = tracking.eventos || []
        
        if (eventos.length === 0) {
          return NextResponse.json(
            { error: 'Nenhum evento de rastreamento encontrado. O código pode ainda não estar no sistema dos Correios.' },
            { status: 404 }
          )
        }
        
        // Formatar eventos para um formato mais amigável
        const formattedEvents = eventos.map((evento: any) => {
          const cidade = evento.unidade?.endereco?.cidade || evento.unidadeDestino?.endereco?.cidade || ''
          const uf = evento.unidade?.endereco?.uf || evento.unidadeDestino?.endereco?.uf || ''
          const location = cidade && uf ? `${cidade} - ${uf}` : cidade || uf || ''
          
          return {
            date: evento.dtHrCriado ? new Date(evento.dtHrCriado).toLocaleDateString('pt-BR') : '',
            time: evento.dtHrCriado ? new Date(evento.dtHrCriado).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '',
            location: location,
            status: evento.codigo || '',
            description: evento.descricao || '',
            fullDate: evento.dtHrCriado || null,
          }
        })
        
        // Determinar status atual (último evento - mais recente)
        const lastEvent = eventos[eventos.length - 1]
        const currentStatus = lastEvent?.descricao || 'Em trânsito'
        
        return NextResponse.json({
          success: true,
          code: tracking.codObjeto || trackingCode.toUpperCase(),
          events: formattedEvents.reverse(), // Do mais antigo para o mais recente
          status: currentStatus,
          type: tracking.tipoPostal?.categoria || 'PAC',
          lastUpdate: lastEvent?.dtHrCriado || null,
        })
      } else {
        return NextResponse.json(
          { error: 'Código de rastreamento não encontrado nos Correios' },
          { status: 404 }
        )
      }
    } catch (correiosError: any) {
      console.error('Erro ao buscar rastreamento dos Correios:', correiosError)
      
      // Se o código não for encontrado, retornar erro amigável
      if (correiosError.message?.includes('não encontrado') || 
          correiosError.message?.includes('not found')) {
        return NextResponse.json(
          { error: 'Código de rastreamento não encontrado. Pode levar algumas horas para aparecer no sistema dos Correios.' },
          { status: 404 }
        )
      }
      
      return NextResponse.json(
        { error: 'Erro ao buscar informações dos Correios. Tente novamente mais tarde.' },
        { status: 500 }
      )
    }
  } catch (error: any) {
    console.error('Error in tracking API:', error)
    return NextResponse.json(
      { error: 'Erro ao processar solicitação de rastreamento' },
      { status: 500 }
    )
  }
}

