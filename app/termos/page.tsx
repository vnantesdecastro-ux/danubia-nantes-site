import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Termos de Uso',
  description: 'Condições de uso da loja Danúbia Nantes Personalizados.',
}

export default function TermosPage() {
  return (
    <article className="container mx-auto px-4 py-12 max-w-3xl">
      <h1 className="text-3xl font-bold text-amber-900 mb-6">Termos de Uso</h1>
      <div className="space-y-4 text-gray-700 leading-relaxed">
        <p>
          Ao usar este site você concorda em fornecer informações verdadeiras no cadastro e no checkout, e em utilizar
          a loja apenas para compras lícitas.
        </p>
        <p>
          Produtos personalizados podem ter prazo de produção informado no pedido. Imagens são ilustrativas; cores e
          detalhes podem variar levemente.
        </p>
        <p>
          Preços, estoque e frete são confirmados no checkout. O contrato de compra se aperfeiçoa com o pagamento
          aprovado.
        </p>
        <p>
          É vedado tentar acessar áreas administrativas sem autorização, explorar falhas de segurança ou utilizar o
          site de forma automatizada abusiva.
        </p>
      </div>
    </article>
  )
}
