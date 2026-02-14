# 🚀 Início Rápido - Usar ngrok

## ⚠️ IMPORTANTE: Você precisa estar na pasta do projeto!

### Passo 1: Abra o PowerShell e navegue para a pasta do projeto

```powershell
cd "C:\Users\victo\Desktop\danubia-nantes-site"
```

### Passo 2: Certifique-se que o servidor está rodando

**Terminal 1 - Servidor Next.js:**
```powershell
cd "C:\Users\victo\Desktop\danubia-nantes-site"
npm run dev
```

Aguarde até aparecer: `✓ Ready` ou `Local: http://localhost:3000`

### Passo 3: Abra um NOVO terminal e execute o ngrok

**Terminal 2 - ngrok:**
```powershell
cd "C:\Users\victo\Desktop\danubia-nantes-site"
npm run ngrok
```

**OU** use diretamente:
```powershell
cd "C:\Users\victo\Desktop\danubia-nantes-site"
.\ngrok.exe http 3000
```

### Passo 4: Copie a URL HTTPS

Você verá algo como:
```
Forwarding  https://abc123-def456.ngrok-free.app -> http://localhost:3000
```

**Copie a URL** (ex: `https://abc123-def456.ngrok-free.app`)

### Passo 5: Atualize o arquivo .env

Abra o arquivo `.env` na pasta do projeto e adicione:
```env
NEXT_PUBLIC_SITE_URL=https://abc123-def456.ngrok-free.app
```

### Passo 6: Reinicie o servidor Next.js

No Terminal 1, pressione `Ctrl+C` e execute novamente:
```powershell
npm run dev
```

## ✅ Resumo dos Comandos

```powershell
# Terminal 1 - Servidor
cd "C:\Users\victo\Desktop\danubia-nantes-site"
npm run dev

# Terminal 2 - ngrok (em outra janela)
cd "C:\Users\victo\Desktop\danubia-nantes-site"
npm run ngrok
```

## 💡 Dica Rápida

Se você estiver sempre na pasta errada, crie um atalho:

1. Clique com botão direito na pasta do projeto
2. "Abrir no Terminal" ou "Open PowerShell window here"
3. Agora você já estará na pasta certa!




