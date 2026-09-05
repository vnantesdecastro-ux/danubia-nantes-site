import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Trocas e Devoluções',
  description: 'Política de trocas e devoluções da Danúbia Nantes Personalizados.',
}

export default function TrocasPage() {
  return (
    <article className="container mx-auto px-4 py-12 max-w-3xl">
      <h1 className="text-3xl font-bold text-amber-900 mb-6">Trocas e Devoluções</h1>
      <div className="space-y-4 text-gray-700 leading-relaxed">
        <p>
          Pedidos de produtos personalizados, feitos sob encomenda, em geral não são passíveis de arrependimento após
          o início da produção, nos termos do Código de Defesa do Consumidor para bens personalizados.
        </p>
        <p>
          Se o item chegar com defeito, avaria no transporte ou divergência grave em relação ao pedido, entre em
          contato em até 7 dias após o recebimento. Vamos avaliar troca, retrabalho ou reembolso.
        </p>
        <p>
          Para abrir uma solicitação, use a página de <Link href="/contato" className="text-amber-700 underline">contato</Link>{' '}
          com o número do pedido e fotos do produto.
        </p>
      </div>
    </article>
  )
}
