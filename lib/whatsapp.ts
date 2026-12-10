import axios from 'axios'

/**
 * Envia mensagem WhatsApp usando API externa
 * Opções: Evolution API, Twilio, Chat API, etc.
 */
export async function sendWhatsAppMessage(message: string, phone: string) {
  const apiUrl = process.env.WHATSAPP_API_URL
  const token = process.env.WHATSAPP_API_TOKEN

  if (!apiUrl || !token) {
    console.log('WhatsApp não configurado. Mensagem:', message)
    return { success: false, error: 'WhatsApp não configurado' }
  }

  try {
    // Formatando número (remove caracteres especiais, adiciona código do país se necessário)
    let formattedPhone = phone.replace(/\D/g, '')
    
    // Se não começar com 55 (código do Brasil), adiciona
    if (!formattedPhone.startsWith('55')) {
      formattedPhone = '55' + formattedPhone
    }

    // Tentar diferentes formatos de API (Evolution API, Twilio, etc.)
    // Evolution API formato
    const response = await axios.post(
      `${apiUrl}/message/sendText/${formattedPhone}`,
      {
        number: formattedPhone,
        text: message,
      },
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'apikey': token, // Algumas APIs usam apikey
        },
      }
    )

    console.log('WhatsApp enviado:', response.data)
    return { success: true, data: response.data }
  } catch (error: any) {
    // Tentar formato alternativo (se a primeira falhar)
    try {
      const formattedPhone = phone.replace(/\D/g, '')
      const altResponse = await axios.post(
        `${apiUrl}/send`,
        {
          phone: formattedPhone,
          message: message,
        },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      )
      console.log('WhatsApp enviado (formato alternativo):', altResponse.data)
      return { success: true, data: altResponse.data }
    } catch (altError: any) {
      console.error('Erro ao enviar WhatsApp:', altError.response?.data || altError.message)
      return { success: false, error: altError.message }
    }
  }
}

/**
 * Formata mensagem de novo pedido para WhatsApp
 */
export function formatNewOrderWhatsAppMessage(orderData: {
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
  const itemsText = orderData.items
    .map((item) => `• ${item.name} x${item.quantity} - R$ ${(item.price * item.quantity).toFixed(2)}`)
    .join('\n')

  return `🛒 *NOVO PEDIDO #${orderData.orderNumber}*

👤 *Cliente:*
${orderData.customerName}
📧 ${orderData.customerEmail}
📞 ${orderData.customerPhone}

📍 *Endereço:*
${orderData.address.street}, ${orderData.address.number}
${orderData.address.complement ? orderData.address.complement + '\n' : ''}${orderData.address.neighborhood} - ${orderData.address.city}/${orderData.address.state}
CEP: ${orderData.address.zipCode}

🛍️ *Produtos:*
${itemsText}

💰 *Resumo:*
Subtotal: R$ ${orderData.subtotal.toFixed(2)}
Frete: R$ ${orderData.shipping.toFixed(2)}
${orderData.discount ? `Desconto${orderData.couponCode ? ` (${orderData.couponCode})` : ''}: - R$ ${orderData.discount.toFixed(2)}\n` : ''}${orderData.couponCode ? `Cupom: ${orderData.couponCode}${orderData.commissionAmount ? ` — comissão R$ ${orderData.commissionAmount.toFixed(2)} (transferir por fora)` : ''}\n` : ''}
*Total: R$ ${orderData.total.toFixed(2)}*

💳 *Pagamento:* ${orderData.paymentMethod.toUpperCase()}

📅 ${new Date().toLocaleString('pt-BR')}`
}

/**
 * Formata mensagem de pagamento confirmado para WhatsApp (admin)
 */
export function formatPaymentConfirmedWhatsAppMessage(data: {
  orderNumber: string
  customerName: string
  customerEmail: string
  customerPhone: string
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
  items: Array<{ name: string; quantity: number; price: number }>
}): string {
  const itemsText = data.items
    .map((item) => `  • ${item.name} x${item.quantity} - R$ ${(item.price * item.quantity).toFixed(2).replace('.', ',')}`)
    .join('\n')

  return `💰 *PAGAMENTO CONFIRMADO!*

✅ Novo pagamento aprovado!

📦 *Pedido:* #${data.orderNumber}
👤 *Cliente:* ${data.customerName}
📧 ${data.customerEmail || 'Não informado'}
📞 ${data.customerPhone || 'Não informado'}

📍 *Endereço de Entrega:*
${data.address.street}, ${data.address.number}
${data.address.complement ? data.address.complement + '\n' : ''}${data.address.neighborhood} - ${data.address.city}/${data.address.state}
CEP: ${data.address.zipCode}

🛍️ *Itens:*
${itemsText}

💰 *Total:* R$ ${data.total.toFixed(2).replace('.', ',')}

✅ O pagamento foi confirmado e o pedido está pronto para ser processado!

Acesse o painel admin para mais detalhes.`
}

/**
 * Formata mensagem de código de rastreamento para WhatsApp
 */
export function formatTrackingWhatsAppMessage(orderData: {
  orderNumber: string
  customerName: string
  trackingCode: string
}) {
  return `📦 *PEDIDO ENVIADO #${orderData.orderNumber}*

Olá ${orderData.customerName}! 👋

Seu pedido foi enviado e já está a caminho!

🔍 *Código de Rastreamento:*
*${orderData.trackingCode}*

Você pode rastrear seu pedido em:
https://www.correios.com.br/precisa-de-ajuda/rastrear-objetos

Obrigado por escolher a Danúbia Nantes Personalizados! ❤️`
}

