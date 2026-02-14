# 🚀 Como Usar o ngrok para Gerar URL Pública

## Passo a Passo

### 1️⃣ Certifique-se que o servidor Next.js está rodando

Em um terminal, execute:
```bash
cd "C:\Users\victo\Desktop\danubia-nantes-site"
npm run dev
```

Aguarde até aparecer: `✓ Ready in Xs` ou `Local: http://localhost:3000`

### 2️⃣ Abra um NOVO terminal e execute o ngrok

```bash
ngrok http 3000
```

### 3️⃣ Copie a URL HTTPS gerada

Você verá algo assim:

```
Forwarding  https://abc123-def456.ngrok-free.app -> http://localhost:3000
```

**Copie a URL HTTPS** (ex: `https://abc123-def456.ngrok-free.app`)

### 4️⃣ Atualize o arquivo .env

Abra o arquivo `.env` na pasta do projeto e adicione/atualize:

```env
NEXT_PUBLIC_SITE_URL=https://abc123-def456.ngrok-free.app
```

**Substitua pela URL que você copiou!**

### 5️⃣ Reinicie o servidor Next.js

No terminal onde está rodando `npm run dev`:
1. Pressione `Ctrl+C` para parar
2. Execute novamente: `npm run dev`

### 6️⃣ Configure o Webhook no Mercado Pago

1. Acesse: https://www.mercadopago.com.br/developers
2. Vá em "Suas integrações" > Sua aplicação
3. Configure o webhook:
   ```
   https://sua-url-ngrok.ngrok-free.app/api/payment/webhook
   ```

## ⚠️ Importante

- **Mantenha o ngrok rodando** enquanto estiver testando
- **A URL muda a cada vez** que você reinicia o ngrok (no plano gratuito)
- **Sempre atualize o .env** quando a URL mudar
- **Reinicie o servidor Next.js** após atualizar o .env

## 🔧 Comandos Úteis

**Ver interface web do ngrok:**
- Abra no navegador: http://localhost:4040
- Você verá todas as requisições passando pelo túnel

**Parar o ngrok:**
- Pressione `Ctrl+C` no terminal do ngrok

## 💡 Dica

Para evitar digitar a URL toda vez, você pode:
1. Copiar a URL do ngrok
2. Colar diretamente no `.env`
3. Salvar o arquivo
4. Reiniciar o servidor Next.js




