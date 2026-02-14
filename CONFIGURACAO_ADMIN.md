# 🔐 Configuração do Admin - Instruções

## ✅ Já está configurado no .env:
- ADMIN_EMAIL="victornantes509@gmail.com"

## 📝 Como criar sua conta admin:

### Opção 1: Pela página do site (RECOMENDADO)

1. **Reinicie o servidor** (se ainda não fez):
   - Pare o servidor (Ctrl+C)
   - Execute: `npm run dev`

2. **Acesse o site:**
   ```
   http://localhost:3000/login
   ```

3. **Crie a conta:**
   - Clique em "Criar Conta"
   - Email: `victornantes509@gmail.com`
   - Senha: `Vidaloka.08`
   - Nome: (opcional)
   - Clique em "Criar Conta"

4. **Pronto!** 
   - Como o email está configurado em `ADMIN_EMAIL`, você será automaticamente admin
   - Você será redirecionado para `/admin`

### Opção 2: Via Prisma Studio

1. **Abra o Prisma Studio:**
   ```bash
   npm run db:studio
   ```

2. **Acesse:** http://localhost:5555

3. **Crie o usuário:**
   - Clique em "User"
   - Clique em "Add record"
   - Preencha:
     - id: (gerado automaticamente)
     - email: `victornantes509@gmail.com`
     - password: (precisa ser hash bcrypt - use a Opção 1 ou 3)
     - isAdmin: `true`
     - createdAt: (automático)
     - updatedAt: (automático)

### Opção 3: Reiniciar servidor e usar API

1. **Reinicie o servidor** (importante após mudanças no código)
   ```bash
   # Pare com Ctrl+C e execute:
   npm run dev
   ```

2. **Depois execute:**
   ```powershell
   $body = @{
       email = "victornantes509@gmail.com"
       password = "Vidaloka.08"
       name = "Admin"
   } | ConvertTo-Json

   Invoke-RestMethod -Uri "http://localhost:3000/api/admin/create-user" -Method Post -Body $body -ContentType "application/json"
   ```

## 🎯 Depois de criar:

1. Faça login em: `http://localhost:3000/login`
2. Use:
   - Email: `victornantes509@gmail.com`
   - Senha: `Vidaloka.08`
3. Você será redirecionado para `/admin`
4. Comece a adicionar produtos!

---

**Dica:** A Opção 1 é a mais simples e funciona imediatamente! 🚀




