# 🔐 Instruções para Login

## ✅ Usuário criado com sucesso!

- **Email:** victornantes509@gmail.com
- **Senha:** Vidaloka.08
- **Status:** Admin ✅

## 🔧 Se ainda estiver dando erro:

### 1. Reinicie o servidor
```bash
# Pare o servidor (Ctrl+C)
# Execute novamente:
npm run dev
```

### 2. Limpe o cache do navegador
- Pressione `Ctrl + Shift + Delete`
- Limpe cookies e cache
- Ou use modo anônimo: `Ctrl + Shift + N`

### 3. Verifique o console do servidor
- Olhe o terminal onde rodou `npm run dev`
- Deve mostrar logs de tentativa de login
- Se houver erros, me envie a mensagem

### 4. Teste a API diretamente

No PowerShell:
```powershell
$body = @{
    email = "victornantes509@gmail.com"
    password = "Vidaloka.08"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "http://localhost:3000/api/auth/login" -Method Post -Body $body -ContentType "application/json"
    Write-Host "✅ Sucesso!" -ForegroundColor Green
    $response
} catch {
    Write-Host "❌ Erro:" -ForegroundColor Red
    $_.Exception.Message
}
```

## 📝 O que foi verificado:

✅ Usuário existe no banco
✅ Senha está correta
✅ Hash bcrypt está válido
✅ isAdmin = true

O problema pode ser:
- Prisma Client precisa ser regenerado
- Servidor precisa ser reiniciado
- Cache do navegador

**Tente reiniciar o servidor primeiro!** 🚀




