import nodemailer from 'nodemailer'

// Configurar transporter de email
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.EMAIL_PORT || '587'),
  secure: false, // true para 465, false para outras portas
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  tls: {
    rejectUnauthorized: process.env.EMAIL_TLS_INSECURE !== 'true',
  },
})

function esc(value: unknown) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function brl(value: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(value) || 0)
}

interface EmailData {
  to: string
  subject: string
  html: string
}

export async function sendEmail({ to, subject, html }: EmailData) {
  try {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.warn('Email não configurado. Mensagem não enviada.')
      return { success: false, error: 'Email não configurado' }
    }

    const info = await transporter.sendMail({
      from: `"Danúbia Nantes Personalizados" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    })

    console.log('Email enviado')
    return { success: true, messageId: info.messageId }
  } catch (error: any) {
    console.error('Erro ao enviar email:', error)
    return { success: false, error: error.message }
  }
}

// Template de email para novo pedido (admin)
export function getNewOrderEmailTemplate(raw: {
  orderNumber: string
  customerName: string
  customerEmail: string
  customerPhone: string
  address: any
  items: any[]
  subtotal: number
  shipping: number
  total: number
  paymentMethod: string
  discount?: number
  couponCode?: string | null
  commissionAmount?: number
}) {
  const orderData = {
    ...raw,
    orderNumber: esc(raw.orderNumber),
    customerName: esc(raw.customerName),
    customerEmail: esc(raw.customerEmail),
    customerPhone: esc(raw.customerPhone),
    paymentMethod: esc(raw.paymentMethod),
    couponCode: raw.couponCode ? esc(raw.couponCode) : raw.couponCode,
    address: {
      street: esc(raw.address?.street),
      number: esc(raw.address?.number),
      complement: raw.address?.complement ? esc(raw.address.complement) : '',
      neighborhood: esc(raw.address?.neighborhood),
      city: esc(raw.address?.city),
      state: esc(raw.address?.state),
      zipCode: esc(raw.address?.zipCode),
    },
    items: raw.items.map((item) => ({ ...item, name: esc(item.name) })),
  }
  const itemsHtml = orderData.items
    .map(
      (item) => `
    <tr>
      <td style="padding: 8px; border-bottom: 1px solid #eee;">${item.name}</td>
      <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
      <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">${brl(item.price * item.quantity)}</td>
    </tr>
  `
    )
    .join('')

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Novo Pedido - ${orderData.orderNumber}</title>
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background-color: #f59e0b; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
          <h1 style="margin: 0;">🛒 Novo Pedido Recebido!</h1>
        </div>
        
        <div style="background-color: #f9fafb; padding: 20px; border: 1px solid #e5e7eb; border-top: none;">
          <h2 style="color: #f59e0b; margin-top: 0;">Pedido #${orderData.orderNumber}</h2>
          
          <div style="background-color: white; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
            <h3 style="margin-top: 0; color: #374151;">👤 Dados do Cliente</h3>
            <p><strong>Nome:</strong> ${orderData.customerName}</p>
            <p><strong>Email:</strong> ${orderData.customerEmail}</p>
            <p><strong>Telefone:</strong> ${orderData.customerPhone}</p>
          </div>

          <div style="background-color: white; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
            <h3 style="margin-top: 0; color: #374151;">📍 Endereço de Entrega</h3>
            <p>
              ${orderData.address.street}, ${orderData.address.number}<br>
              ${orderData.address.complement ? orderData.address.complement + '<br>' : ''}
              ${orderData.address.neighborhood} - ${orderData.address.city}/${orderData.address.state}<br>
              CEP: ${orderData.address.zipCode}
            </p>
          </div>

          <div style="background-color: white; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
            <h3 style="margin-top: 0; color: #374151;">🛍️ Produtos</h3>
            <table style="width: 100%; border-collapse: collapse;">
              <thead>
                <tr style="background-color: #f3f4f6;">
                  <th style="padding: 8px; text-align: left; border-bottom: 2px solid #e5e7eb;">Produto</th>
                  <th style="padding: 8px; text-align: center; border-bottom: 2px solid #e5e7eb;">Qtd</th>
                  <th style="padding: 8px; text-align: right; border-bottom: 2px solid #e5e7eb;">Total</th>
                </tr>
              </thead>
              <tbody>
                ${itemsHtml}
              </tbody>
            </table>
          </div>

          <div style="background-color: white; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
            <h3 style="margin-top: 0; color: #374151;">💰 Resumo do Pedido</h3>
            <table style="width: 100%;">
              <tr>
                <td style="padding: 8px 0;"><strong>Subtotal:</strong></td>
                <td style="padding: 8px 0; text-align: right;">${brl(orderData.subtotal)}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0;"><strong>Frete:</strong></td>
                <td style="padding: 8px 0; text-align: right;">${brl(orderData.shipping)}</td>
              </tr>
              ${
                orderData.discount
                  ? `<tr>
                <td style="padding: 8px 0;"><strong>Desconto${orderData.couponCode ? ` (${orderData.couponCode})` : ''}:</strong></td>
                <td style="padding: 8px 0; text-align: right;">- ${brl(orderData.discount)}</td>
              </tr>`
                  : ''
              }
              <tr style="font-size: 18px; font-weight: bold; border-top: 2px solid #e5e7eb;">
                <td style="padding: 8px 0;"><strong>Total:</strong></td>
                <td style="padding: 8px 0; text-align: right; color: #f59e0b;">${brl(orderData.total)}</td>
              </tr>
            </table>
          </div>

          <div style="background-color: white; padding: 15px; border-radius: 8px;">
            <p><strong>💳 Método de Pagamento:</strong> ${orderData.paymentMethod.toUpperCase()}</p>
            ${
              orderData.couponCode
                ? `<p><strong>Cupom:</strong> ${orderData.couponCode}${
                    orderData.commissionAmount
                      ? ` — comissão da influenciadora ${brl(orderData.commissionAmount)} (você transfere por fora; o Mercado Pago recebe o total)`
                      : ''
                  }</p>`
                : ''
            }
            <p><strong>📅 Data do Pedido:</strong> ${new Date().toLocaleString('pt-BR')}</p>
          </div>
        </div>

        <div style="background-color: #f3f4f6; padding: 15px; text-align: center; border-radius: 0 0 8px 8px; margin-top: 20px;">
          <p style="margin: 0; color: #6b7280; font-size: 14px;">
            Danúbia Nantes Personalizados<br>
            Sistema de Pedidos
          </p>
        </div>
      </body>
    </html>
  `
}

// Template de email para pagamento confirmado (cliente)
export function getPaymentConfirmedEmailTemplate(data: {
  orderNumber: string
  customerName: string
  address: {
    street: string
    number: string
    complement?: string
    neighborhood: string
    city: string
    state: string
    zipCode: string
  }
  total: number
  items: Array<{ name: string; quantity: number; price: number; subtotal: number }>
}): string {
  const itemsHtml = data.items
    .map(
      (item) => `
    <tr>
      <td style="padding: 12px; border-bottom: 1px solid #eee;">${esc(item.name)}</td>
      <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
      <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right;">${brl(item.price)}</td>
      <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right;">${brl(item.subtotal)}</td>
    </tr>
  `
    )
    .join('')

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Pagamento Confirmado</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0;">✅ Pagamento Confirmado!</h1>
      </div>
      
      <div style="background: #ffffff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 10px 10px;">
        <p style="font-size: 18px; margin-bottom: 20px;">Olá, <strong>${esc(data.customerName)}</strong>!</p>
        
        <p style="margin-bottom: 20px;">
          Seu pagamento foi <strong style="color: #10b981;">confirmado com sucesso</strong>!
        </p>
        
        <div style="background: #f0fdf4; border-left: 4px solid #10b981; padding: 15px; margin: 20px 0; border-radius: 5px;">
          <p style="margin: 0; font-size: 16px;">
            <strong>Pedido #${esc(data.orderNumber)}</strong>
          </p>
          <p style="margin: 5px 0 0 0; color: #059669;">
            Pagamento aprovado - Seu pedido será processado em breve!
          </p>
        </div>

        <div style="background: #f9fafb; border: 1px solid #e5e7eb; padding: 20px; border-radius: 5px; margin: 30px 0;">
          <h3 style="margin-top: 0; color: #374151; border-bottom: 2px solid #f59e0b; padding-bottom: 10px;">📍 Endereço de Entrega</h3>
          <p style="margin: 0; line-height: 1.8;">
            ${esc(data.address.street)}, ${esc(data.address.number)}<br>
            ${data.address.complement ? esc(data.address.complement) + '<br>' : ''}
            ${esc(data.address.neighborhood)} - ${esc(data.address.city)}/${esc(data.address.state)}<br>
            CEP: ${esc(data.address.zipCode)}
          </p>
        </div>

        <h2 style="color: #1f2937; border-bottom: 2px solid #f59e0b; padding-bottom: 10px; margin-top: 30px;">Itens do Pedido</h2>
        
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
          <thead>
            <tr style="background: #f9fafb;">
              <th style="padding: 12px; text-align: left; border-bottom: 2px solid #e5e7eb;">Produto</th>
              <th style="padding: 12px; text-align: center; border-bottom: 2px solid #e5e7eb;">Qtd</th>
              <th style="padding: 12px; text-align: right; border-bottom: 2px solid #e5e7eb;">Preço</th>
              <th style="padding: 12px; text-align: right; border-bottom: 2px solid #e5e7eb;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="3" style="padding: 12px; text-align: right; font-weight: bold; border-top: 2px solid #e5e7eb;">Total:</td>
              <td style="padding: 12px; text-align: right; font-weight: bold; font-size: 18px; color: #f59e0b; border-top: 2px solid #e5e7eb;">
                ${brl(data.total)}
              </td>
            </tr>
          </tfoot>
        </table>

        <div style="background: #fffbeb; border: 1px solid #fbbf24; padding: 20px; border-radius: 5px; margin: 30px 0;">
          <p style="margin: 0; color: #92400e;">
            <strong>📦 Próximos Passos:</strong><br>
            • Seu pedido será preparado e enviado em breve<br>
            • Você receberá o código de rastreamento quando for enviado<br>
            • Acompanhe seu pedido em <strong>Minha Conta → Meus Pedidos</strong>
          </p>
        </div>

        <p style="margin-top: 30px; color: #6b7280; font-size: 14px;">
          Obrigado por escolher a Danúbia Nantes Personalizados! 🎉
        </p>
      </div>
    </body>
    </html>
  `
}

// Template de email para código de rastreamento (cliente)
export function getTrackingEmailTemplate(orderData: {
  orderNumber: string
  customerName: string
  trackingCode: string
}) {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Seu pedido foi enviado - ${esc(orderData.orderNumber)}</title>
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background-color: #10b981; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
          <h1 style="margin: 0;">📦 Seu Pedido Foi Enviado!</h1>
        </div>
        
        <div style="background-color: #f9fafb; padding: 20px; border: 1px solid #e5e7eb; border-top: none;">
          <p>Olá <strong>${esc(orderData.customerName)}</strong>,</p>
          
          <p>Ótimas notícias! Seu pedido <strong>#${esc(orderData.orderNumber)}</strong> foi enviado e já está a caminho!</p>

          <div style="background-color: white; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center; border: 2px solid #10b981;">
            <h2 style="margin-top: 0; color: #374151;">🔍 Código de Rastreamento</h2>
            <p style="font-size: 24px; font-weight: bold; color: #10b981; margin: 10px 0;">
              ${esc(orderData.trackingCode)}
            </p>
            <a href="https://www.correios.com.br/precisa-de-ajuda/rastrear-objetos" 
               style="display: inline-block; background-color: #10b981; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin-top: 10px;">
              Rastrear Pedido
            </a>
          </div>

          <p>Você pode rastrear seu pedido no site dos Correios usando o código acima.</p>

          <p>Obrigado por escolher a <strong>Danúbia Nantes Personalizados</strong>!</p>
        </div>

        <div style="background-color: #f3f4f6; padding: 15px; text-align: center; border-radius: 0 0 8px 8px; margin-top: 20px;">
          <p style="margin: 0; color: #6b7280; font-size: 14px;">
            Danúbia Nantes Personalizados<br>
            Qualidade e cuidado em cada detalhe
          </p>
        </div>
      </body>
    </html>
  `
}

