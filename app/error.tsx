'use client'

import Link from 'next/link'

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="container mx-auto px-4 py-20">
      <div className="surface-card mx-auto max-w-xl px-8 py-12 text-center">
        <p className="text-xs uppercase tracking-[0.22em] text-[#9a3412]">Algo saiu do lugar</p>
        <h1 className="mt-3 font-display text-4xl text-stone-900">Não foi possível abrir esta página</h1>
        <p className="mt-4 text-stone-600">
          Tente de novo. Se continuar, volte para a loja e fale com a gente pelo contato.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button type="button" onClick={() => reset()} className="btn-primary">
            Tentar de novo
          </button>
          <Link href="/loja" className="btn-secondary">
            Ir para a loja
          </Link>
        </div>
      </div>
    </div>
  )
}
