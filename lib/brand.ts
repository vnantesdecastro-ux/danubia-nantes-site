export const STORE_NAME = 'Ateliê Nômade'

/**
 * Nome no extrato do cartão. O Mercado Pago aceita no máximo 13 caracteres
 * e não aceita acento. "ATELIE NOMADE" cabe nesse limite.
 */
export const STORE_STATEMENT_DESCRIPTOR = 'ATELIE NOMADE'

const STORE_NAME_REPLACEMENTS: Array<[string, string]> = [
  ['Sobre a Danúbia Nantes', `Sobre o ${STORE_NAME}`],
  ['Sobre a Danubia Nantes', `Sobre o ${STORE_NAME}`],
  ['no ateliê da Danúbia Nantes', `no ${STORE_NAME}`],
  ['no ateliê da Danubia Nantes', `no ${STORE_NAME}`],
  ['A Danúbia Nantes Personalizados', `O ${STORE_NAME}`],
  ['A Danubia Nantes Personalizados', `O ${STORE_NAME}`],
  ['a Danúbia Nantes Personalizados', `o ${STORE_NAME}`],
  ['a Danubia Nantes Personalizados', `o ${STORE_NAME}`],
  ['da Danúbia Nantes Personalizados', `do ${STORE_NAME}`],
  ['da Danubia Nantes Personalizados', `do ${STORE_NAME}`],
  ['da Danúbia Nantes', `do ${STORE_NAME}`],
  ['da Danubia Nantes', `do ${STORE_NAME}`],
  ['na Danúbia Nantes Personalizados', `no ${STORE_NAME}`],
  ['na Danubia Nantes Personalizados', `no ${STORE_NAME}`],
  ['Danúbia Nantes Personalizados', STORE_NAME],
  ['Danubia Nantes Personalizados', STORE_NAME],
  ['Danúbia Personalizados', STORE_NAME],
  ['Danubia Personalizados', STORE_NAME],
  ['DANÚBIA NANTES', 'ATELIÊ NÔMADE'],
  ['DANUBIA NANTES', 'ATELIE NOMADE'],
  ['Danúbia Nantes', STORE_NAME],
  ['Danubia Nantes', STORE_NAME],
]

/** Troca o nome antigo da loja em textos já salvos (páginas editáveis). */
export function renameStoreName(text: string) {
  return STORE_NAME_REPLACEMENTS.reduce((value, [from, to]) => value.split(from).join(to), text)
}
