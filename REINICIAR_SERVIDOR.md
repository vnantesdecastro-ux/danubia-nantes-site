# 🔄 Como Reiniciar o Servidor Corretamente

## ✅ Passos para resolver o erro:

### 1. Pare TODOS os processos Node.js
```powershell
Get-Process -Name node | Stop-Process -Force
```

### 2. Aguarde 3 segundos
(Deixe o sistema finalizar os processos)

### 3. Navegue até a pasta do projeto
```bash
cd C:\Users\victo\Desktop\danubia-nantes-site
```

### 4. Regenerar o Prisma Client
```bash
npx prisma generate
```

### 5. Iniciar o servidor
```bash
npm run dev
```

### 6. Aguarde ver a mensagem:
```
✓ Ready in Xms
○ Local: http://localhost:3000
```

## 🧪 Testar se está funcionando:

### Teste 1: API de Health
Acesse: `http://localhost:3000/api/health`
Deve retornar: `{"status":"ok",...}`

### Teste 2: API de Teste do Banco
Acesse: `http://localhost:3000/api/test-db`
Se retornar JSON = ✅ Funcionando
Se retornar HTML ou erro = ❌ Ainda há problema

### Teste 3: Login
Acesse: `http://localhost:3000/login`
Tente fazer login com:
- Email: victornantes509@gmail.com
- Senha: Vidaloka.08

## ⚠️ Se ainda der erro:

1. Verifique o **terminal** onde o servidor está rodando
2. Procure por mensagens de erro em **vermelho**
3. Me envie essas mensagens para eu ajudar!

---

**Importante:** Sempre pare o servidor completamente antes de reiniciar! 🚀




