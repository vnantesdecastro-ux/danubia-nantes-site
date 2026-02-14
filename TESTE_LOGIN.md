# 🔍 Debug do Login

## Verificações:

1. **Verifique o console do servidor** (terminal onde rodou `npm run dev`)
   - Deve mostrar logs de tentativa de login
   - Procure por erros em vermelho

2. **Verifique o console do navegador** (F12)
   - Aba "Console"
   - Procure por erros

3. **Teste a API diretamente:**

No PowerShell:
```powershell
$body = @{
    email = "victornantes509@gmail.com"
    password = "Vidaloka.08"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3000/api/auth/login" -Method Post -Body $body -ContentType "application/json"
```

## Possíveis problemas:

1. **Prisma Client não gerado:**
   ```bash
   npx prisma generate
   ```

2. **Banco de dados não encontrado:**
   - Verifique se `prisma/dev.db` existe

3. **Hash da senha incorreto:**
   - O hash foi gerado com bcrypt
   - Pode precisar recriar o usuário

## Solução rápida:

Se continuar dando erro, vamos recriar o usuário com um script mais simples.




