import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Política de Privacidade',
  description: 'Como a Danúbia Nantes Personalizados trata os dados pessoais dos clientes.',
}

export default function PoliticaPrivacidadePage() {
  return (
    <article className="container mx-auto px-4 py-12 max-w-3xl prose prose-amber">
      <h1 className="text-3xl font-bold text-amber-900 mb-6">Política de Privacidade</h1>
      <p className="text-gray-600 mb-6">Última atualização: 2 de setembro de 2026</p>
      <div className="space-y-4 text-gray-700 leading-relaxed">
        <p>
          Esta loja coleta dados necessários para processar pedidos: nome, e-mail, telefone, endereço de entrega e
          informações de pagamento tratadas pelo Mercado Pago. Não armazenamos dados completos de cartão.
        </p>
        <p>
          Os dados são usados para entregar produtos, emitir comunicação sobre o pedido, cumprir obrigações legais e
          melhorar o atendimento. Não vendemos seus dados a terceiros.
        </p>
        <p>
          Parceiros que podem receber dados estritamente necessários: Mercado Pago (pagamento), Correios (frete e
          rastreio), provedor de e-mail e, se configurado, API de WhatsApp.
        </p>
        <p>
          Você pode solicitar acesso, correção ou exclusão dos seus dados pelo formulário de contato. Contas e pedidos
          podem ser retidos pelo prazo exigido pela legislação fiscal brasileira.
        </p>
      </div>
    </article>
  )
}
