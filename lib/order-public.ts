const HIDDEN_ORDER_FIELDS = [
  'commissionAmount',
  'commissionPaid',
  'commissionPaidAt',
  'commissionPayoutId',
  'commissionPayout',
] as const

export function omitCommissionFields<T extends object>(order: T) {
  const copy = { ...order } as Record<string, unknown>
  for (const field of HIDDEN_ORDER_FIELDS) {
    delete copy[field]
  }
  return copy as Omit<T, (typeof HIDDEN_ORDER_FIELDS)[number]>
}
