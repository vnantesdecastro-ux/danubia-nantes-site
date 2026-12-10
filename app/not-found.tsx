import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="container mx-auto px-4 py-20">
      <div className="surface-card mx-auto max-w-xl px-8 py-12 text-center">
        <p className="text-xs uppercase tracking-[0.22em] text-[#9a3412]">404</p>
        <h1 className="mt-3 font-display text-4xl text-stone-900">Página não encontrada</h1>
        <p className="mt-4 text-stone-600">
          Esse endereço não existe ou a peça saiu do ar. A loja continua no começo da casa.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className="btn-primary">
            Voltar ao início
          </Link>
          <Link href="/loja" className="btn-secondary">
            Ver a loja
          </Link>
        </div>
        <nav className="mt-8 flex flex-wrap justify-center gap-4 text-sm text-stone-600" aria-label="Atalhos">
          <Link href="/contato" className="underline">
            Contato
          </Link>
          <Link href="/rastreamento" className="underline">
            Rastreamento
          </Link>
          <Link href="/login" className="underline">
            Entrar
          </Link>
        </nav>
      </div>
    </div>
  )
}
