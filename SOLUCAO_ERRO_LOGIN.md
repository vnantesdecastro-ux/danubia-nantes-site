# 🔧 Solução para Erro de Login

## Erro: "Unexpected token '<', "<!DOCTYPE "... is not valid JSON"

Este erro significa que o servidor está retornando HTML (página de erro) ao invés de JSON.

## ✅ Solução:

### 1. Reinicie o servidor COMPLETAMENTE

**Pare todos os processos Node:**
```powershell
Get-Process -Name node | Stop-Process -Force
```

**Espere 3 segundos e inicie novamente:**
```bash
cd C:\Users\victo\Desktop\danubia-nantes-site
npm run dev
```

### 2. Aguarde o servidor iniciar completamente

Você deve ver no terminal:
```
✓ Ready in Xms
○ Local: http://localhost:3000
```

### 3. Teste a API de teste primeiro

Acesse no navegador ou PowerShell:
```
http://localhost:3000/api/test
```

Deve retornar JSON:
```json
{
  "status": "ok",
  "message": "Conexão com banco funcionando"
}
```

Se retornar erro, o problema está no Prisma.

### 4. Se ainda der erro

**Regenere o Prisma Client:**
```bash
npx prisma generate
```

**Verifique o banco:**
```bash
npm run db:studio
```

Acesse http://localhost:5555 e verifique se o usuário existe.

### 5. Teste o login novamente

1. Limpe o cache do navegador (Ctrl + Shift + Delete)
2. Acesse: http://localhost:3000/login
3. Use:
   - Email: victornantes509@gmail.com
   - Senha: Vidaloka.08

---

**Importante:** Sempre reinicie o servidor após mudanças no código! 🚀




