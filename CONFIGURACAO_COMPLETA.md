# ✅ Configuração Completa - Mercado Pago

## 🔑 Credenciais Configuradas

✅ **Access Token:** Configurado  
✅ **Public Key:** Configurado  
✅ **URL do Site:** Configurada  
✅ **Client ID:** Configurado  
✅ **Client Secret:** Configurado  

## 🌐 URLs Configuradas

- **URL Pública:** `https://cramponnae-unprostrated-ernesto.ngrok-free.dev`
- **URL Webhook:** `https://cramponnae-unprostrated-ernesto.ngrok-free.dev/api/payment/webhook`

## 📋 Próximos Passos Obrigatórios

### 1. Reiniciar o Servidor Next.js

No terminal onde está rodando `npm run dev`:
```bash
# Pressione Ctrl+C para parar
# Depois execute:
npm run dev
```

### 2. Configurar Webhook no Mercado Pago

1. **Acesse:** https://www.mercadopago.com.br/developers
2. **Faça login** com sua conta
3. Vá em **"Suas integrações"**
4. Selecione sua **aplicação**
5. Procure por **"Webhooks"** ou **"Notificações"**
6. Clique em **"Configurar webhooks"** ou **"Adicionar URL"**
7. Cole esta URL:
   ```
   https://cramponnae-unprostrated-ernesto.ngrok-free.dev/api/payment/webhook
   ```
8. Selecione os eventos:
   - ✅ **`payment`** (obrigatório)
   - ✅ **`merchant_order`** (opcional, recomendado)
9. Clique em **"Salvar"** ou **"Configurar"**

### 3. Testar a Integração

#### Teste 1: Criar um Produto
1. Acesse: `https://cramponnae-unprostrated-ernesto.ngrok-free.dev/admin`
2. Faça login
3. Crie um produto de teste

#### Teste 2: Fazer um Pedido de Teste
1. Acesse o site público
2. Adicione produtos ao carrinho
3. Vá para o checkout
4. Escolha PIX ou Cartão
5. Complete o pedido

#### Teste 3: Pagamento com Cartão de Teste
Use os cartões de teste do Mercado Pago:
- **Aprovado:** `5031 7557 3453 0604`
- **Rejeitado:** `5031 4332 1540 6351`
- CVV: `123`
- Data: qualquer data futura

Documentação: https://www.mercadopago.com.br/developers/pt/docs/checkout-pro/test-cards

### 4. Verificar Webhooks

1. Acesse a interface do ngrok: http://localhost:4040
2. Você verá todas as requisições
3. Quando um pagamento for feito, você verá uma requisição POST para `/api/payment/webhook`

## ⚠️ Importante

### Desenvolvimento (Atual)
- ✅ Credenciais de **TESTE** configuradas
- ✅ ngrok para URL pública
- ⚠️ URL do ngrok muda a cada reinício

### Produção (Quando publicar)
1. Troque para credenciais de **PRODUÇÃO**
2. Faça deploy no Vercel/Netlify
3. Use a URL do deploy (não ngrok)
4. Atualize o webhook no Mercado Pago com a URL de produção

## 🔧 Troubleshooting

### Webhook não recebe notificações
- Verifique se o ngrok está rodando
- Verifique se a URL está correta no Mercado Pago
- Veja os logs em http://localhost:4040
- Verifique os logs do servidor Next.js

### Erro ao criar pagamento
- Verifique se as credenciais estão corretas no `.env`
- Verifique se reiniciou o servidor após atualizar o `.env`
- Veja os logs do console do servidor

### QR Code PIX não aparece
- No modo teste, alguns QR Codes podem não funcionar
- Tente usar cartão de crédito para teste
- Verifique os logs do servidor

## 📚 Documentação Útil

- SDK Mercado Pago: https://github.com/mercadopago/sdk-nodejs
- API Reference: https://www.mercadopago.com.br/developers/pt/reference
- Webhooks: https://www.mercadopago.com.br/developers/pt/docs/your-integrations/notifications/webhooks
- Cartões de Teste: https://www.mercadopago.com.br/developers/pt/docs/checkout-pro/test-cards




