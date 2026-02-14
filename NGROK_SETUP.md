# Como Expor o Site Localmente para o Mercado Pago

Para configurar o Mercado Pago, você precisa de uma URL pública. Esta é uma forma simples de fazer isso durante o desenvolvimento:

## 1. Instalar ngrok

### Windows:
1. Baixe em: https://ngrok.com/download
2. Extraia o arquivo `ngrok.exe`
3. Coloque na pasta do projeto ou em uma pasta no PATH

### Ou usando Chocolatey:
```powershell
choco install ngrok
```

## 2. Executar ngrok

Abra um novo terminal e execute:

```powershell
ngrok http 3000
```

Você verá algo como:

```
Forwarding  https://abc123-def456.ngrok-free.app -> http://localhost:3000
```

## 3. Configurar a URL no .env

Copie a URL do ngrok (ex: `https://abc123-def456.ngrok-free.app`) e adicione no arquivo `.env`:

```env
NEXT_PUBLIC_SITE_URL=https://abc123-def456.ngrok-free.app
```

## 4. Reiniciar o servidor Next.js

Depois de atualizar o `.env`, reinicie o servidor:

```powershell
npm run dev
```

## 5. Configurar Webhook no Mercado Pago

1. Acesse: https://www.mercadopago.com.br/developers
2. Vá em "Suas integrações" > Sua aplicação
3. Configure o webhook com a URL:
   ```
   https://sua-url-ngrok.ngrok-free.app/api/payment/webhook
   ```

## Observações

- A URL do ngrok muda a cada vez que você reinicia (no plano gratuito)
- Para URL fixa, use ngrok com conta paga ou deploy em produção
- Durante desenvolvimento, você precisará atualizar o webhook no Mercado Pago sempre que reiniciar o ngrok

## Alternativa: Deploy Temporário

Para uma solução mais permanente, faça deploy no Vercel (grátis):

1. Instale Vercel CLI: `npm i -g vercel`
2. Execute: `vercel`
3. Use a URL fornecida pelo Vercel




