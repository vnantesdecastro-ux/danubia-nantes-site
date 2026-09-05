import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Sobre',
  description:
    'Conheça a Danúbia Nantes Personalizados: miniaturas de carros e canecas exclusivas, feitas com cuidado e qualidade.',
}

export default function SobrePage() {
  return (
    <div className="bg-amber-50/40">
      <section className="bg-gradient-to-br from-amber-50 to-amber-100 py-16">
        <div className="container mx-auto px-4 max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-amber-700 mb-3">Nossa história</p>
          <h1 className="text-4xl font-bold text-amber-900 mb-4">Sobre a Danúbia Nantes</h1>
          <p className="text-lg text-amber-800">
            Personalizados únicos para quem ama carros clássicos, detalhes e presentes feitos com carinho.
          </p>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16 max-w-3xl space-y-8 text-gray-700 leading-relaxed">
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
            <div key={item.title} className="rounded-xl bg-white p-5 shadow-sm border border-amber-100">
              <h2 className="font-semibold text-amber-900 mb-2">{item.title}</h2>
              <p className="text-sm text-gray-600">{item.text}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-4 pt-4">
          <Link
            href="/produtos"
            className="inline-flex justify-center rounded-lg bg-amber-600 px-6 py-3 font-semibold text-white hover:bg-amber-700"
          >
            Ver produtos
          </Link>
          <Link
            href="/contato"
            className="inline-flex justify-center rounded-lg border-2 border-amber-600 px-6 py-3 font-semibold text-amber-700 hover:bg-amber-50"
          >
            Falar conosco
          </Link>
        </div>
      </section>
    </div>
  )
}
