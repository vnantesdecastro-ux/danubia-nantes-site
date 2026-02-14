# ✅ ngrok Configurado - Como Usar Agora

## 🎉 Boa notícia!

O ngrok.exe foi copiado para a pasta do projeto. Agora você pode usar de 3 formas:

## Método 1: Usando o script npm (Recomendado)

```powershell
npm run ngrok
```

## Método 2: Usando o caminho direto

```powershell
cd "C:\Users\victo\Desktop\danubia-nantes-site"
.\ngrok.exe http 3000
```

## Método 3: Usando o script .bat

```powershell
.\scripts\start-ngrok.bat
```

## 📋 Passo a Passo Completo

### 1. Certifique-se que o servidor está rodando

Em um terminal, execute:
```powershell
npm run dev
```

### 2. Abra um NOVO terminal e execute o ngrok

```powershell
npm run ngrok
```

Ou:
```powershell
.\ngrok.exe http 3000
```

### 3. Você verá algo assim:

```
Forwarding  https://abc123-def456.ngrok-free.app -> http://localhost:3000
```

**Copie a URL HTTPS** (ex: `https://abc123-def456.ngrok-free.app`)

### 4. Atualize o arquivo .env

Abra `.env` e adicione/atualize:
```env
NEXT_PUBLIC_SITE_URL=https://abc123-def456.ngrok-free.app
```

### 5. Reinicie o servidor Next.js

1. Pare o servidor (Ctrl+C)
2. Execute novamente: `npm run dev`

### 6. Configure o Webhook no Mercado Pago

```
https://sua-url-ngrok.ngrok-free.app/api/payment/webhook
```

## ⚠️ Lembrete

- Mantenha o ngrok rodando enquanto testar
- A URL muda a cada vez que reinicia o ngrok
- Sempre atualize o .env quando a URL mudar
- Reinicie o servidor após atualizar o .env




