# Verificar e Corrigir Variável NEXT_PUBLIC_GOOGLE_CLIENT_ID no Vercel

O login funciona no localhost mas não no Vercel. Isso significa que a variável `NEXT_PUBLIC_GOOGLE_CLIENT_ID` não está sendo lida corretamente no build.

---

## 🔍 Passo 1: Verificar se a Variável Existe

1. Acesse: https://vercel.com/dashboard
2. Selecione o projeto **"danubia-nantes-site"**
3. Vá em **Settings** → **Environment Variables**

### Verificar:
- ✅ Existe `NEXT_PUBLIC_GOOGLE_CLIENT_ID`?
- ✅ O valor está correto: `646265205739-bf8rht374a5qlict9r707va74p3ibpma.apps.googleusercontent.com`
- ✅ Está marcado para **Production**, **Preview** e **Development**?

---

## 🔧 Passo 2: Se a Variável NÃO Existe ou Está Errada

### Criar/Editar a Variável:

1. Se não existir, clique em **"Add New"**
2. Se existir mas estiver errada, clique nos três pontos (...) → **Edit**

3. Configure:
   - **Key (Nome):** `NEXT_PUBLIC_GOOGLE_CLIENT_ID`
   - **Value (Valor):** `646265205739-bf8rht374a5qlict9r707va74p3ibpma.apps.googleusercontent.com`
   - **Environments:** Marque todas as opções:
     - ✅ Production
     - ✅ Preview  
     - ✅ Development

4. Clique em **Save**

---

## 🔄 Passo 3: Fazer Redeploy (CRÍTICO!)

**IMPORTANTE:** Variáveis `NEXT_PUBLIC_*` só são aplicadas durante o BUILD. Você PRECISA fazer um novo deploy!

### Opção A: Redeploy Manual (Rápido)

1. No Vercel, vá em **Deployments**
2. Clique nos três pontos (...) do último deploy
3. Selecione **Redeploy**
4. Aguarde o deploy terminar (2-5 minutos)

### Opção B: Push no Git (Recomendado)

1. Faça qualquer mudança pequena no código (ou apenas um commit vazio)
2. Faça `git push`
3. O Vercel fará deploy automaticamente

---

## 🧪 Passo 4: Verificar se Funcionou

### Depois do Redeploy:

1. Aguarde o deploy terminar completamente
2. Aguarde mais 1-2 minutos (para garantir que está ativo)
3. Acesse: `https://danubiapersonalizados.com.br/login`
4. Abra o Console do navegador (F12 → Console)
5. Digite: `console.log(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID)`
6. Deve aparecer o Client ID (não `undefined`)

### Se Aparecer `undefined`:

- A variável não foi aplicada no build
- Verifique se marcou todos os ambientes (Production, Preview, Development)
- Faça outro redeploy

---

## 🆘 Problemas Comuns

### "A variável existe mas não funciona"
- **Solução:** Variáveis `NEXT_PUBLIC_*` precisam de um novo BUILD para serem aplicadas
- Faça um redeploy após adicionar/editar a variável

### "Funciona no localhost mas não no Vercel"
- **Causa:** A variável não está configurada no Vercel OU não foi feito redeploy após adicionar
- **Solução:** Verifique a variável e faça redeploy

### "O botão do Google não aparece"
- **Causa:** O Client ID está vazio ou `undefined`
- **Solução:** Verifique se a variável está configurada e faça redeploy

---

## ✅ Checklist

- [ ] Variável `NEXT_PUBLIC_GOOGLE_CLIENT_ID` existe no Vercel
- [ ] Valor está correto
- [ ] Está marcada para Production, Preview e Development
- [ ] Fiz redeploy após adicionar/editar a variável
- [ ] Aguardei o deploy terminar
- [ ] Testei no site e o botão aparece/funciona

---

## 💡 Dica Importante

**Variáveis `NEXT_PUBLIC_*` são "embutidas" no código JavaScript durante o BUILD.**

Isso significa:
- Se você adicionar a variável DEPOIS do build, ela não estará disponível
- Você SEMPRE precisa fazer um novo build (redeploy) após adicionar/editar variáveis `NEXT_PUBLIC_*`

---

Me avise quando verificar e fizer o redeploy! 🚀

