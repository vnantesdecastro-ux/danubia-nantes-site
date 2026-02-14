# 📧 Como Configurar Email Gmail para Recuperação de Senha

## ⚠️ IMPORTANTE: Senha de App do Google

O Gmail não permite mais usar a senha normal da conta. Você precisa criar uma **"Senha de App"** (App Password).

---

## 📋 Passo 1: Ativar Verificação em 2 Etapas

1. Acesse: **https://myaccount.google.com/security**
2. Procure por **"Verificação em duas etapas"**
3. Clique em **"Ativar"** (se ainda não estiver ativada)
4. Siga as instruções para configurar (pode usar seu celular)

**⚠️ IMPORTANTE:** Você PRECISA ter a verificação em 2 etapas ativada para criar uma Senha de App!

---

## 📋 Passo 2: Criar Senha de App

1. Acesse: **https://myaccount.google.com/apppasswords**
   - Ou vá em: **Conta Google** → **Segurança** → **Senhas de app**

2. Se não aparecer a opção "Senhas de app":
   - Verifique se a verificação em 2 etapas está ativada
   - Pode levar alguns minutos para aparecer após ativar

3. Em **"Selecione o app"**, escolha: **"Outro (nome personalizado)"**
4. Digite: **"Danubia Nantes Site"**
5. Clique em **"Gerar"**

6. **COPIE A SENHA** que aparecer (16 caracteres, sem espaços)
   - Exemplo: `abcd efgh ijkl mnop` → copie como `abcdefghijklmnop`
   - ⚠️ **IMPORTANTE:** Você só verá essa senha UMA VEZ! Copie agora!

---

## 📋 Passo 3: Adicionar no .env

Abra o arquivo `.env` e cole a senha de app:

```env
EMAIL_PASS="cole-a-senha-de-app-aqui"
```

**Exemplo:**
```env
EMAIL_PASS="abcdefghijklmnop"
```

---

## 📋 Passo 4: Reiniciar o Servidor

1. Pare o servidor (Ctrl+C)
2. Inicie novamente: `npm run dev`

---

## ✅ Testar

1. Acesse: `http://localhost:3000/esqueci-senha`
2. Digite um email cadastrado
3. Clique em "Enviar Link de Recuperação"
4. Verifique o email (pode estar na pasta de spam)

---

## 🆘 Problemas Comuns

### "Não consigo criar Senha de App"
- ✅ Verifique se a verificação em 2 etapas está ativada
- ✅ Aguarde alguns minutos após ativar a verificação
- ✅ Tente acessar diretamente: https://myaccount.google.com/apppasswords

### "Email não chega"
- ✅ Verifique a pasta de spam
- ✅ Verifique se a senha de app está correta (sem espaços)
- ✅ Verifique o console do servidor para ver erros
- ✅ Certifique-se de que reiniciou o servidor após adicionar no `.env`

### "Erro de autenticação"
- ✅ Verifique se copiou a senha de app corretamente (16 caracteres)
- ✅ Certifique-se de que não há espaços na senha
- ✅ Verifique se o `EMAIL_USER` está correto no `.env`

---

## 📝 Exemplo Completo do .env

```env
EMAIL_HOST="smtp.gmail.com"
EMAIL_PORT="587"
EMAIL_USER="vnantesdecastro@gmail.com"
EMAIL_PASS="abcdefghijklmnop"
```

---

## 🔒 Segurança

- ✅ A senha de app é específica para este app
- ✅ Você pode revogar a senha de app a qualquer momento
- ✅ Não compartilhe a senha de app com ninguém
- ✅ Se suspeitar de uso indevido, revogue e crie uma nova

