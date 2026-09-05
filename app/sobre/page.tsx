import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Sobre',
  description:
    'Conheça a Danúbia Nantes Personalizados: miniaturas de carros e canecas exclusivas, feitas com cuidado e qualidade.',
}

export default function SobrePage() {
  return (
    <div>
      <section className="container mx-auto px-4 py-16 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#9a3412] mb-3">Nossa história</p>
        <h1 className="font-display text-4xl sm:text-5xl text-stone-900 mb-5">Sobre a Danúbia Nantes</h1>
        <p className="text-lg text-stone-600 leading-relaxed">
          Personalizados únicos para quem ama carros clássicos, detalhes e presentes feitos com carinho.
        </p>
      </section>

      <section className="container mx-auto px-4 pb-16 max-w-3xl space-y-8 text-stone-700 leading-relaxed">
        <p>
          A <strong>Danúbia Nantes Personalizados</strong> nasceu do gosto por miniaturas de carros — Fuscas, Kombis e
          outros clássicos — e pela vontade de transformar objetos do dia a dia em peças exclusivas. Cada produto é
          pensado para ser especial: seja uma miniatura para coleção ou uma caneca com identidade própria.
        </p>
        <p>
          Trabalhamos com materiais escolhidos com cuidado e com um atendimento próximo. O objetivo é simples: você
          receber um item bonito, bem feito e com a história que combinou com você.
        </p>

        <div className="grid gap-6 sm:grid-cols-3">
          {[
            { title: 'Peças únicas', text: 'Miniaturas e canecas personalizadas, sem produção em massa.' },
            { title: 'Qualidade', text: 'Acabamento caprichado e atenção aos detalhes de cada encomenda.' },
            { title: 'Envio para o Brasil', text: 'Frete calculado no checkout e rastreamento quando o pedido sai.' },
          ].map((item) => (
            <div key={item.title} className="surface-card p-5">
              <h2 className="font-display text-xl text-stone-900 mb-2">{item.title}</h2>
              <p className="text-sm text-stone-600">{item.text}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-4">
          <Link href="/produtos" className="btn-primary">
            Ver a loja
          </Link>
          <Link href="/contato" className="btn-secondary">
            Falar conosco
          </Link>
        </div>
      </section>
    </div>
  )
}
