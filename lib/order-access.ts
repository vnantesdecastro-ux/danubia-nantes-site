export type OrderReader = { id: string; isAdmin: boolean } | null

export function canReadOrder(reader: OrderReader, order: { userId: string | null }) {
  if (reader?.isAdmin) return true
  if (order.userId) return reader?.id === order.userId
  return true
}
