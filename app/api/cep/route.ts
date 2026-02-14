import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

/**
 * Busca endereço pelo CEP usando ViaCEP
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const cep = searchParams.get('cep')

    if (!cep) {
      return NextResponse.json(
        { error: 'CEP é obrigatório' },
        { status: 400 }
      )
    }

    // Limpar CEP (remover traços e espaços)
    const cleanCep = cep.replace(/\D/g, '')

    if (cleanCep.length !== 8) {
      return NextResponse.json(
        { error: 'CEP inválido' },
        { status: 400 }
      )
    }

    // Buscar CEP na API ViaCEP
    const response = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`)

    if (!response.ok) {
      return NextResponse.json(
        { error: 'Erro ao buscar CEP' },
        { status: 500 }
      )
    }

    const data = await response.json()

    if (data.erro) {
      return NextResponse.json(
        { error: 'CEP não encontrado' },
        { status: 404 }
      )
    }

    // Mapear resposta da ViaCEP para nosso formato
    return NextResponse.json({
      street: data.logradouro || '',
      neighborhood: data.bairro || '',
      city: data.localidade || '',
      state: data.uf || '',
      zipCode: cleanCep,
    })
  } catch (error: any) {
    console.error('Error fetching CEP:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar CEP' },
      { status: 500 }
    )
  }
}
