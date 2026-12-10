export function resolvePeriod(input: { period?: string | null; from?: string | null; to?: string | null }) {
  const from = input.from?.trim() || ''
  const to = input.to?.trim() || ''

  if (from || to) {
    const createdAt: { gte?: Date; lte?: Date } = {}
    if (from) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(from)) {
        throw new Error('Data inicial inválida. Use AAAA-MM-DD.')
      }
      createdAt.gte = new Date(`${from}T00:00:00.000-03:00`)
    }
    if (to) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(to)) {
        throw new Error('Data final inválida. Use AAAA-MM-DD.')
      }
      createdAt.lte = new Date(`${to}T23:59:59.999-03:00`)
    }
    if (createdAt.gte && createdAt.lte && createdAt.gte > createdAt.lte) {
      throw new Error('A data inicial é posterior à data final.')
    }
    return { createdAt, period: 'custom' as const }
  }

  const period = input.period || 'all'
  const start = new Date()
  switch (period) {
    case 'monthly':
      start.setMonth(start.getMonth() - 1)
      return { createdAt: { gte: start }, period }
    case 'quarterly':
      start.setMonth(start.getMonth() - 3)
      return { createdAt: { gte: start }, period }
    case 'semiannual':
      start.setMonth(start.getMonth() - 6)
      return { createdAt: { gte: start }, period }
    case 'annual':
      start.setFullYear(start.getFullYear() - 1)
      return { createdAt: { gte: start }, period }
    case 'all':
      return { createdAt: undefined, period: 'all' as const }
    default:
      throw new Error('Período inválido.')
  }
}
