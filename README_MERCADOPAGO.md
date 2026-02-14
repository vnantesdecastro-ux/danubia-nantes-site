# Configuração do Mercado Pago

## Variáveis de Ambiente Necessárias

Adicione no arquivo `.env`:

```env
MERCADOPAGO_ACCESS_TOKEN=seu_access_token_aqui
MERCADOPAGO_PUBLIC_KEY=sua_public_key_aqui
NEXT_PUBLIC_SITE_URL=https://seu-dominio.com.br
```

## Como Obter as Credenciais

1. Acesse [https://www.mercadopago.com.br/developers](https://www.mercadopago.com.br/developers)
2. Faça login ou crie uma conta
3. Acesse "Suas integrações"
4. Crie uma nova aplicação ou use uma existente
5. Copie o **Access Token** (credenciais de produção ou teste)
6. Copie a **Public Key**

## URLs Necessárias para Configurar no Mercado Pago

### 1. URL do Site
Você precisa de uma URL pública para configurar os webhooks. Opções:

#### Opção A: Usar ngrok (para desenvolvimento)
```bash
# Instalar ngrok: https://ngrok.com/download
ngrok http 3000
```

Use a URL fornecida pelo ngrok (ex: `https://abc123.ngrok.io`) como `NEXT_PUBLIC_SITE_URL`

#### Opção B: Deploy em produção
- Vercel: https://vercel.com
- Netlify: https://netlify.com
- Railway: https://railway.app

### 2. Configurar Webhook no Mercado Pago

1. Acesse sua aplicação no Mercado Pago
2. Vá em "Webhooks" ou "Notificações"
3. Adicione a URL: `https://seu-dominio.com.br/api/payment/webhook`
4. Selecione os eventos: `payment`

## Endpoints Criados

- `POST /api/payment/mercadopago` - Criar pagamento (PIX ou Cartão)
- `POST /api/payment/webhook` - Receber notificações do Mercado Pago

## Modo de Teste vs Produção

### Teste (Sandbox)
- Use credenciais de teste do Mercado Pago
- Cartões de teste: https://www.mercadopago.com.br/developers/pt/docs/checkout-pro/test-cards

### Produção
- Use credenciais de produção
- Certifique-se de ter configurado a URL pública corretamente
- Teste os webhooks em ambiente real

## Observações

- O webhook é chamado pelo Mercado Pago quando há mudanças no status do pagamento
- Certifique-se de que a URL do webhook é acessível publicamente
- O Mercado Pago tenta reenviar webhooks que falharam, então sempre retorne status 200




