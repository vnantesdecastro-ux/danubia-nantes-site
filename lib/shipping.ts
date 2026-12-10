export type ShippingOption = {
  codigo: string
  nome: string
  valor: number
  prazo: number
  valorFormatado: string
  estimativa: boolean
}

const FOZ_ORIGIN_CEP = '85851000'

function onlyDigits(value: string) {
  return String(value || '').replace(/\D/g, '')
}

function formatBRL(value: number) {
  return value.toFixed(2).replace('.', ',')
}

function option(
  codigo: string,
  nome: string,
  valor: number,
  prazo: number,
  estimativa = false
): ShippingOption {
  return {
    codigo,
    nome,
    valor,
    prazo,
    valorFormatado: formatBRL(valor),
    estimativa,
  }
}

export function getOriginCep() {
  const fromEnv = onlyDigits(process.env.CORREIOS_CEP_ORIGEM || '')
  return fromEnv.length === 8 ? fromEnv : FOZ_ORIGIN_CEP
}

export function prazoLabel(prazo: number) {
  if (prazo <= 0) return 'Retirada no ateliê'
  if (prazo === 1) return 'Entrega em até 1 dia útil'
  return `Entrega em até ${prazo} dias úteis`
}

async function lookupCep(cep: string) {
  const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`, {
    cache: 'no-store',
  })
  if (!response.ok) return null
  const data = await response.json()
  if (data?.erro) return null
  return {
    city: String(data.localidade || '').trim(),
    state: String(data.uf || '').trim().toUpperCase(),
  }
}

function isFozCep(cep: string) {
  const prefix = Number(cep.slice(0, 5))
  return prefix >= 85850 && prefix <= 85867
}

export async function isSameCityDelivery(destinationCep: string) {
  const origin = getOriginCep()
  if (origin === destinationCep || (isFozCep(origin) && isFozCep(destinationCep))) {
    return true
  }

  try {
    const [from, to] = await Promise.all([lookupCep(origin), lookupCep(destinationCep)])
    if (!from || !to) return isFozCep(destinationCep)
    return from.city.toLowerCase() === to.city.toLowerCase() && from.state === to.state
  } catch {
    return isFozCep(destinationCep)
  }
}

export function localShippingOptions(city = 'Foz do Iguaçu'): ShippingOption[] {
  return [
    option('LOCAL', `Entrega em ${city}`, 12, 1),
    option('RETIRADA', 'Retirar no ateliê (grátis)', 0, 0),
  ]
}

export function estimateShippingOptions(destinationCep: string): ShippingOption[] {
  if (isFozCep(destinationCep)) {
    return localShippingOptions()
  }

  const prefix = Number(destinationCep.slice(0, 2))
  const inParana = prefix === 80 || prefix === 81 || prefix === 82 || prefix === 83 || prefix === 84 || prefix === 85 || prefix === 86 || prefix === 87
  if (inParana) {
    return [
      option('PAC', 'PAC', 22, 4, true),
      option('SEDEX', 'SEDEX', 32, 2, true),
    ]
  }

  return [
    option('PAC', 'PAC', 28, 8, true),
    option('SEDEX', 'SEDEX', 42, 3, true),
  ]
}

export async function quoteShipping(cepDestino: string, peso = 0.3): Promise<{
  opcoes: ShippingOption[]
  aviso: string | null
  error?: string
}> {
  const cepFormatado = String(cepDestino || '').replace(/\D/g, '')
  if (cepFormatado.length !== 8) {
    return { opcoes: [], aviso: null, error: 'CEP inválido' }
  }

  if (await isSameCityDelivery(cepFormatado)) {
    return { opcoes: localShippingOptions('Foz do Iguaçu'), aviso: null }
  }

  const pesoSeguro = Math.min(30, Math.max(0.3, Number(peso) || 0.3))
  const cepOrigem = getOriginCep()

  try {
    const { calcularPrecoPrazo } = await import('correios-brasil')
    const resultado = await calcularPrecoPrazo({
      sCepOrigem: cepOrigem,
      sCepDestino: cepFormatado,
      nVlPeso: String(pesoSeguro),
      nCdFormato: '1',
      nVlComprimento: '20',
      nVlAltura: '10',
      nVlLargura: '20',
      nCdServico: ['04510', '04014'],
      nVlDiametro: '0',
    })
    const opcoes = mapCorreiosOptions(resultado)
    if (opcoes.length > 0) {
      return { opcoes, aviso: null }
    }
  } catch (error) {
    console.error('Erro ao consultar Correios:', error)
  }

  return {
    opcoes: estimateShippingOptions(cepFormatado),
    aviso: 'Correios indisponível no momento. Frete estimado.',
  }
}

export function mapCorreiosOptions(resultado: unknown): ShippingOption[] {
  if (!Array.isArray(resultado)) return []

  return resultado
    .map((item: any) => {
      const codigo = String(item.Codigo || item.codigo || '')
      const rawValor = String(item.Valor || '0').trim()
      const valor = parseFloat(rawValor.replace(/\./g, '').replace(',', '.'))
      const prazo = parseInt(String(item.PrazoEntrega || '0'), 10)
      const erro = String(item.MsgErro || item.Erro || '').trim()
      const nome = codigo === '04510' ? 'PAC' : codigo === '04014' ? 'SEDEX' : codigo || 'Correios'

      if (erro && (!valor || Number.isNaN(valor))) return null
      if (!valor || Number.isNaN(valor) || !prazo) return null

      return option(codigo || nome, nome, valor, prazo, false)
    })
    .filter((item): item is ShippingOption => Boolean(item))
}
