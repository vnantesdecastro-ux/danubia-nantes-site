# 🔧 Configuração do Mercado Pago

## ✅ O que foi implementado

1. **API de Pagamento Mercado Pago** (`/api/payment/mercadopago`)
   - Suporte para PIX
   - Suporte para Cartão de Crédito
   - Criação de preferências de pagamento
   - Webhook para receber notificações

2. **Webhook** (`/api/payment/webhook`)
   - Recebe notificações do Mercado Pago
   - Atualiza status dos pedidos automaticamente
   - Suporta todos os status de pagamento

3. **Página de Pagamento PIX** (`/checkout/pix`)
   - Exibe QR Code do PIX
   - Código copia e cola
   - Redirecionamento para Mercado Pago (se necessário)

## 📋 Passo a Passo para Configurar

### 1. Obter Credenciais do Mercado Pago

1. Acesse: https://www.mercadopago.com.br/developers
2. Faça login ou crie uma conta
3. Vá em **"Suas integrações"**
4. Clique em **"Criar aplicação"** ou use uma existente
5. Copie:
   - **Access Token** (Teste ou Produção)
   - **Public Key**

### 2. Configurar Variáveis de Ambiente

Edite o arquivo `.env` e adicione:

```env
MERCADOPAGO_ACCESS_TOKEN=APP_USR-1234567890-123456-abcdefghijklmnopqrstuvwxyz-123456789
MERCADOPAGO_PUBLIC_KEY=APP_USR-abcdefghijklmnopqrstuvwxyz-123456789
NEXT_PUBLIC_SITE_URL=https://seu-dominio.com.br
```

**⚠️ IMPORTANTE:** 
- Use credenciais de **TESTE** durante desenvolvimento
- Use credenciais de **PRODUÇÃO** apenas quando o site estiver no ar

### 3. Obter URL Pública (para Webhooks)

Você precisa de uma URL pública para configurar os webhooks. Opções:

#### Opção A: ngrok (Desenvolvimento Local)

1. Baixe: https://ngrok.com/download
2. Execute: `ngrok http 3000`
3. Copie a URL (ex: `https://abc123.ngrok-free.app`)
4. Adicione no `.env`: `NEXT_PUBLIC_SITE_URL=https://abc123.ngrok-free.app`

⚠️ A URL do ngrok muda a cada reinício no plano gratuito.

#### Opção B: Deploy em Produção

1. **Vercel (Recomendado):**
   ```bash
   npm i -g vercel
   vercel
   ```

2. **Netlify:**
   - Conecte seu repositório GitHub
   - Deploy automático

3. **Railway / Render:**
   - Conecte seu repositório
   - Deploy automático

Use a URL fornecida pelo serviço de hosting.

### 4. Configurar Webhook no Mercado Pago

1. Acesse sua aplicação no Mercado Pago
2. Vá em **"Webhooks"** ou **"Notificações"**
3. Adicione a URL:
   ```
   https://seu-dominio.com.br/api/payment/webhook
   ```
4. Selecione os eventos: **`payment`**

### 5. Testar

#### Modo Teste (Sandbox)

Use cartões de teste:
- **Aprovado:** `5031 7557 3453 0604`
- **Rejeitado:** `5031 4332 1540 6351`
- CVV: `123`
- Data: qualquer data futura

Documentação completa: https://www.mercadopago.com.br/developers/pt/docs/checkout-pro/test-cards

#### Para PIX em Teste

O Mercado Pago fornecerá QR Codes de teste que podem ser visualizados no painel.

## 📁 Arquivos Criados

- `app/api/payment/mercadopago/route.ts` - API principal de pagamento
- `app/api/payment/webhook/route.ts` - Webhook para notificações
- `app/api/orders/[id]/route.ts` - Buscar pedido por ID
- `app/checkout/pix/page.tsx` - Página de pagamento PIX
- `README_MERCADOPAGO.md` - Documentação adicional
- `NGROK_SETUP.md` - Guia para usar ngrok

## 🔄 Fluxo de Pagamento

### PIX:
1. Cliente finaliza checkout
2. Sistema cria preferência no Mercado Pago
3. Cliente é redirecionado para `/checkout/pix`
4. QR Code é exibido
5. Cliente paga
6. Mercado Pago envia webhook
7. Sistema atualiza status do pedido

### Cartão:
1. Cliente finaliza checkout
2. Sistema cria preferência no Mercado Pago
3. Cliente é redirecionado para página do Mercado Pago
4. Cliente preenche dados do cartão
5. Após pagamento, retorna para `/checkout/sucesso`
6. Mercado Pago envia webhook
7. Sistema atualiza status do pedido

## ⚠️ Importante

1. **Sempre retorne 200** no webhook (mesmo em caso de erro) para evitar reenvios
2. **Use HTTPS** em produção (webhooks não funcionam com HTTP)
3. **Valide** as notificações do Mercado Pago antes de processar
4. **Mantenha logs** de todas as transações para debug

## 🐛 Troubleshooting

### Webhook não está sendo chamado
- Verifique se a URL está acessível publicamente
- Use ferramentas como https://webhook.site para testar
- Verifique os logs do Mercado Pago no painel

### QR Code não aparece
- Verifique se o Access Token está correto
- Verifique os logs do servidor para erros
- No modo teste, alguns QR Codes podem não aparecer imediatamente

### Status não atualiza
- Verifique se o webhook está configurado corretamente
- Verifique os logs do servidor
- Confirme que o `external_reference` está sendo usado corretamente

## 📚 Documentação Oficial

- SDK: https://github.com/mercadopago/sdk-nodejs
- API Reference: https://www.mercadopago.com.br/developers/pt/reference
- Webhooks: https://www.mercadopago.com.br/developers/pt/docs/your-integrations/notifications/webhooks




