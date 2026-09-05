export class PrismaBetterSqlite3 {
  constructor(_config?: { url: string }) {
    throw new Error('SQLite não está disponível na Vercel.')
  }
}
