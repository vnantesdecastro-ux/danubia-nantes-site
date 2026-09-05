export const SITE_PAGE_SLUGS = [
  'sobre',
  'contato',
  'termos',
  'politica-privacidade',
  'trocas-devolucoes',
] as const

export type SitePageSlug = (typeof SITE_PAGE_SLUGS)[number]

export type SitePageContent = {
  title: string
  subtitle: string
  body: string
  whatsapp: string
}

export const PAGE_LABELS: Record<SitePageSlug, string> = {
  sobre: 'Sobre',
  contato: 'Contato',
  termos: 'Termos de uso',
  'politica-privacidade': 'Política de privacidade',
  'trocas-devolucoes': 'Trocas e devoluções',
}

export const PAGE_DEFAULTS: Record<SitePageSlug, SitePageContent> = {
  sobre: {
    title: 'Sobre a Danúbia Nantes',
    subtitle: 'Personalizados únicos para quem ama carros clássicos, detalhes e presentes feitos com carinho.',
    body: `A Danúbia Nantes Personalizados nasceu do gosto por miniaturas de carros — Fuscas, Kombis e outros clássicos — e pela vontade de transformar objetos do dia a dia em peças exclusivas. Cada produto é pensado para ser especial: seja uma miniatura para coleção ou uma caneca com identidade própria.

Trabalhamos com materiais escolhidos com cuidado e com um atendimento próximo. O objetivo é simples: você receber um item bonito, bem feito e com a história que combinou com você.`,
    whatsapp: '',
  },
  contato: {
    title: 'Contato',
    subtitle: 'Dúvidas sobre um produto, encomenda personalizada ou status de pedido? Envie uma mensagem.',
    body: '',
    whatsapp: '',
  },
  termos: {
    title: 'Termos de Uso',
    subtitle: '',
    body: `Ao usar este site você concorda em fornecer informações verdadeiras no cadastro e no checkout, e em utilizar a loja apenas para compras lícitas.

Produtos personalizados podem ter prazo de produção informado no pedido. Imagens são ilustrativas; cores e detalhes podem variar levemente.

Preços, estoque e frete são confirmados no checkout. O contrato de compra se aperfeiçoa com o pagamento aprovado.

É vedado tentar acessar áreas administrativas sem autorização, explorar falhas de segurança ou utilizar o site de forma automatizada abusiva.`,
    whatsapp: '',
  },
  'politica-privacidade': {
    title: 'Política de Privacidade',
    subtitle: '',
    body: `Esta loja coleta dados necessários para processar pedidos: nome, e-mail, telefone, endereço de entrega e informações de pagamento tratadas pelo Mercado Pago. Não armazenamos dados completos de cartão.

Os dados são usados para entregar produtos, emitir comunicação sobre o pedido, cumprir obrigações legais e melhorar o atendimento. Não vendemos seus dados a terceiros.

Parceiros que podem receber dados estritamente necessários: Mercado Pago (pagamento), Correios (frete e rastreio), provedor de e-mail e, se configurado, API de WhatsApp.

Você pode solicitar acesso, correção ou exclusão dos seus dados pelo formulário de contato. Contas e pedidos podem ser retidos pelo prazo exigido pela legislação fiscal brasileira.`,
    whatsapp: '',
  },
  'trocas-devolucoes': {
    title: 'Trocas e Devoluções',
    subtitle: '',
    body: `Pedidos de produtos personalizados, feitos sob encomenda, em geral não são passíveis de arrependimento após o início da produção, nos termos do Código de Defesa do Consumidor para bens personalizados.

Se o item chegar com defeito, avaria no transporte ou divergência grave em relação ao pedido, entre em contato em até 7 dias após o recebimento. Vamos avaliar troca, retrabalho ou reembolso.

Para abrir uma solicitação, use a página de contato com o número do pedido e fotos do produto.`,
    whatsapp: '',
  },
}

export function isSitePageSlug(value: string): value is SitePageSlug {
  return (SITE_PAGE_SLUGS as readonly string[]).includes(value)
}
