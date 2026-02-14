# ✅ URL Configurada!

## 🌐 Sua URL Pública:

```
https://cramponnae-unprostrated-ernesto.ngrok-free.dev
```

## ✅ Já foi adicionada no arquivo .env

## 📋 Próximos Passos:

### 1. Reinicie o servidor Next.js

No terminal onde está rodando `npm run dev`:
1. Pressione `Ctrl+C` para parar
2. Execute novamente: `npm run dev`

### 2. Configure o Webhook no Mercado Pago

1. Acesse: https://www.mercadopago.com.br/developers
2. Faça login
3. Vá em **"Suas integrações"**
4. Selecione sua aplicação
5. Vá em **"Webhooks"** ou **"Notificações"**
6. Adicione a URL:
   ```
   https://cramponnae-unprostrated-ernesto.ngrok-free.dev/api/payment/webhook
   ```
7. Selecione o evento: **`payment`**
8. Salve

### 3. Teste o Site

Acesse no navegador:
```
https://cramponnae-unprostrated-ernesto.ngrok-free.dev
```

Você deve ver seu site funcionando!

## ⚠️ Importante:

- **Mantenha o ngrok rodando** enquanto estiver testando
- Se você fechar o ngrok, a URL mudará
- Sempre atualize o `.env` se a URL mudar
- Reinicie o servidor após atualizar o `.env`

## 🔧 Para Produção:

Quando for colocar em produção, faça deploy no:
- **Vercel** (recomendado): https://vercel.com
- **Netlify**: https://netlify.com
- **Railway**: https://railway.app

E use a URL do deploy no `.env` e no webhook do Mercado Pago.




