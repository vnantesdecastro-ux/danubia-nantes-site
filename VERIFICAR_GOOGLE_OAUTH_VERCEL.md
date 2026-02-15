# Verificar e Corrigir Google OAuth no Vercel

O login funciona no localhost mas não no domínio. Vamos verificar e corrigir:

---

## 🔍 Passo 1: Verificar Variáveis de Ambiente no Vercel

### 1. Acessar o Vercel
1. Acesse: https://vercel.com/dashboard
2. Selecione o projeto **"danubia-nantes-site"**
3. Vá em **Settings** → **Environment Variables**

### 2. Verificar se `NEXT_PUBLIC_GOOGLE_CLIENT_ID` existe
1. Procure pela variável `NEXT_PUBLIC_GOOGLE_CLIENT_ID`
2. Verifique se o valor está correto (deve ser o Client ID do Google)

**Se NÃO existir:**
- Clique em **"Add New"**
- **Key:** `NEXT_PUBLIC_GOOGLE_CLIENT_ID`
- **Value:** Cole o Client ID do Google (ex: `646265205739-bf8rht374a5qlict9r707va74p3ibpma.apps.googleusercontent.com`)
- **Environments:** Marque **Production**, **Preview** e **Development**
- Clique em **Save**

**Se existir mas estiver errado:**
- Clique nos três pontos (...) ao lado da variável
- Selecione **Edit**
- Corrija o valor
- Clique em **Save**

---

## 🔍 Passo 2: Verificar Google Cloud Console

### 1. Acessar o Google Cloud Console
1. Acesse: https://console.cloud.google.com/
2. Vá em **APIs e Serviços** → **Credenciais**
3. Clique no seu OAuth Client ID

### 2. Verificar Origens JavaScript Autorizadas
Certifique-se de que está listado:
- ✅ `http://localhost:3000`
- ✅ `https://danubiapersonalizados.com.br`

**Se `https://danubiapersonalizados.com.br` NÃO estiver:**
1. Clique em **"+ ADICIONAR URI"**
2. Adicione: `https://danubiapersonalizados.com.br`
3. Clique em **"ADICIONAR"**

### 3. Verificar URIs de Redirecionamento Autorizados
Certifique-se de que está listado:
- ✅ `http://localhost:3000/api/auth/google`
- ✅ `https://danubiapersonalizados.com.br/api/auth/google`

**Se `https://danubiapersonalizados.com.br/api/auth/google` NÃO estiver:**
1. Clique em **"+ ADICIONAR URI"**
2. Adicione: `https://danubiapersonalizados.com.br/api/auth/google`
3. Clique em **"ADICIONAR"**

### 4. Salvar
1. Role até o final da página
2. Clique em **"SALVAR"**
3. Aguarde alguns segundos

---

## 🔄 Passo 3: Fazer Redeploy no Vercel

Após atualizar as variáveis de ambiente, você precisa fazer um redeploy:

### Opção A: Redeploy Manual
1. No Vercel, vá em **Deployments**
2. Clique nos três pontos (...) do último deploy
3. Selecione **Redeploy**
4. Aguarde o deploy terminar (2-5 minutos)

### Opção B: Push no Git (Recomendado)
Se você fizer qualquer mudança no código e fazer `git push`, o Vercel faz deploy automaticamente.

---

## 🧪 Passo 4: Testar

### 1. Aguardar Propagação
- Aguarde **5-10 minutos** após salvar no Google Cloud Console
- Aguarde o deploy terminar no Vercel

### 2. Testar o Login
1. Acesse: `https://danubiapersonalizados.com.br/login`
2. Abra o Console do navegador (F12 → Console)
3. Clique em **"Entrar com Google"**
4. Veja se aparece algum erro no console

### 3. Verificar Erros Comuns

**Erro: "The given origin is not allowed"**
- O domínio não foi adicionado no Google Cloud Console
- Solução: Adicione `https://danubiapersonalizados.com.br` nas Origens JavaScript

**Erro: "redirect_uri_mismatch"**
- A URI de redirecionamento não está correta
- Solução: Adicione `https://danubiapersonalizados.com.br/api/auth/google` nas URIs de Redirecionamento

**Erro: "invalid_client"**
- O Client ID está errado ou não está configurado no Vercel
- Solução: Verifique se `NEXT_PUBLIC_GOOGLE_CLIENT_ID` está correto no Vercel

**Nenhum erro, mas não abre o popup:**
- A variável `NEXT_PUBLIC_GOOGLE_CLIENT_ID` pode estar vazia
- Solução: Verifique no Vercel e faça um redeploy

---

## 📋 Checklist Completo

- [ ] `NEXT_PUBLIC_GOOGLE_CLIENT_ID` existe no Vercel
- [ ] O valor está correto (Client ID do Google)
- [ ] `https://danubiapersonalizados.com.br` está nas Origens JavaScript (Google Cloud)
- [ ] `https://danubiapersonalizados.com.br/api/auth/google` está nas URIs de Redirecionamento (Google Cloud)
- [ ] Salvei as alterações no Google Cloud Console
- [ ] Fiz redeploy no Vercel
- [ ] Aguardei 5-10 minutos
- [ ] Testei o login

---

## 🆘 Se Ainda Não Funcionar

### Verificar no Console do Navegador:
1. Abra: `https://danubiapersonalizados.com.br/login`
2. Pressione **F12**
3. Vá na aba **Console**
4. Clique em **"Entrar com Google"**
5. Copie qualquer erro que aparecer
6. Me envie o erro para eu ajudar

### Verificar Network:
1. No DevTools (F12), vá na aba **Network**
2. Clique em **"Entrar com Google"**
3. Procure por requisições que falharam (vermelhas)
4. Clique nelas e veja a mensagem de erro

---

## 💡 Dica

Se você atualizou as variáveis de ambiente no Vercel, **sempre faça um redeploy** para que as mudanças sejam aplicadas!

---

Me avise o que encontrou! 🚀

