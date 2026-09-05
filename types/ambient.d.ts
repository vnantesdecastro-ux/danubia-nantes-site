declare module 'pg' {
  export class Pool {
    constructor(config?: { connectionString?: string; max?: number })
    end(): Promise<void>
  }
}

declare module 'correios-brasil' {
  export function calcularPrecoPrazo(args: Record<string, unknown>): Promise<any>
  export function rastrearEncomendas(codes: string[]): Promise<any>
}
