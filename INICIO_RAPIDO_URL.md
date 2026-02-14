# 🚀 Início Rápido - Gerar URL Pública

## Passo a Passo Simples

### 1️⃣ Abra DOIS terminais

**Terminal 1 - Servidor Next.js:**
```bash
cd "C:\Users\victo\Desktop\danubia-nantes-site"
npm run dev
```

Aguarde até aparecer: `✓ Ready in Xs`

**Terminal 2 - Criar Túnel:**
```bash
cd "C:\Users\victo\Desktop\danubia-nantes-site"
npm run tunnel
```

### 2️⃣ Copie a URL gerada

Você verá algo como:
```
🌐═══════════════════════════════════════════════════
   URL PÚBLICA GERADA:
   https://danubia-nantes.loca.lt
═══════════════════════════════════════════════════
```

### 3️⃣ Atualize o arquivo .env

Abra o arquivo `.env` e adicione/atualize:
```env
NEXT_PUBLIC_SITE_URL=https://danubia-nantes.loca.lt
```

### 4️⃣ Reinicie o servidor Next.js

No Terminal 1, pressione `Ctrl+C` e depois execute novamente:
```bash
npm run dev
```

### 5️⃣ Configure o Webhook no Mercado Pago

Acesse: https://www.mercadopago.com.br/developers

1. Vá em "Suas integrações"
2. Selecione sua aplicação
3. Configure o webhook:
   ```
   https://danubia-nantes.loca.lt/api/payment/webhook
   ```

## ⚠️ Importante

- **Mantenha ambos os terminais abertos** (servidor + túnel)
- Se a URL mudar, atualize o `.env` e reinicie o servidor
- Para produção, considere fazer deploy no Vercel

## 🔧 Troubleshooting

**Erro: "Servidor não está rodando"**
→ Execute `npm run dev` primeiro no Terminal 1

**URL não funciona**
→ Verifique se ambos os terminais estão abertos
→ Verifique se a porta 3000 está livre

**Webhook não recebe notificações**
→ Certifique-se que `NEXT_PUBLIC_SITE_URL` está correto no `.env`
→ Reinicie o servidor após atualizar o `.env`
