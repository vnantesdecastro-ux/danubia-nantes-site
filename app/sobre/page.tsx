import type { Metadata } from 'next'
import Link from 'next/link'
import { getSitePage } from '@/lib/site-pages'
import { pageMetadata } from '@/lib/seo'
import { STORE_NAME } from '@/lib/brand'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = pageMetadata({
  title: 'Sobre',
  description: `A história do ${STORE_NAME}, de miniaturas e canecas.`,
  path: '/sobre',
})

export default async function SobrePage() {
  const page = await getSitePage('sobre')

  return (
    <div>
      <section className="container mx-auto px-4 py-16 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#9a3412] mb-3">Nossa história</p>
        <h1 className="font-display text-4xl sm:text-5xl text-stone-900 mb-5">{page.title}</h1>
        {page.subtitle ? <p className="text-lg text-stone-600 leading-relaxed">{page.subtitle}</p> : null}
      </section>

      <section className="container mx-auto px-4 pb-16 max-w-3xl space-y-6 text-stone-700 leading-relaxed">
        {page.body.split(/\n{2,}/).map((part) => (
          <p key={part.slice(0, 48)}>{part}</p>
        ))}
        <div className="flex flex-col sm:flex-row gap-3 pt-4">
          <Link href="/loja" className="btn-primary">
            Ir para a loja
          </Link>
          <Link href="/login" className="btn-secondary">
            Entrar
          </Link>
        </div>
      </section>
    </div>
  )
}
