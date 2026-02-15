# Corrigir Login com Google - Adicionar Domínio

O login com Google está travando porque o domínio `danubiapersonalizados.com.br` precisa ser adicionado no Google Cloud Console.

---

## 🔧 Passo a Passo

### Passo 1: Acessar o Google Cloud Console

1. Acesse: https://console.cloud.google.com/
2. Faça login com a conta que criou o OAuth Client ID
3. Selecione o projeto correto (o que contém seu OAuth Client ID)

---

### Passo 2: Ir para Credenciais

1. No menu lateral, clique em **"APIs e Serviços"** (APIs & Services)
2. Clique em **"Credenciais"** (Credentials)
3. Você verá uma lista de credenciais

---

### Passo 3: Editar o OAuth Client ID

1. Procure pelo OAuth Client ID que você está usando
2. Clique no **nome** do OAuth Client ID (não no ícone de lápis, mas no nome mesmo)
3. Isso abrirá a página de detalhes

---

### Passo 4: Adicionar Origens JavaScript Autorizadas

1. Role a página até encontrar a seção **"Origens JavaScript autorizadas"** (Authorized JavaScript origins)
2. Clique em **"+ ADICIONAR URI"** ou **"+ ADD URI"**
3. Adicione:
   ```
   https://danubiapersonalizados.com.br
   ```
4. Clique em **"ADICIONAR"** ou **"ADD"**

**Certifique-se de que também está lá:**
- `http://localhost:3000` (para desenvolvimento local)

---

### Passo 5: Adicionar URIs de Redirecionamento Autorizados

1. Role até a seção **"URIs de redirecionamento autorizados"** (Authorized redirect URIs)
2. Clique em **"+ ADICIONAR URI"** ou **"+ ADD URI"**
3. Adicione:
   ```
   https://danubiapersonalizados.com.br/api/auth/google
   ```
4. Clique em **"ADICIONAR"** ou **"ADD"**

**Certifique-se de que também está lá:**
- `http://localhost:3000/api/auth/google` (para desenvolvimento local)

---

### Passo 6: Salvar

1. Role até o final da página
2. Clique em **"SALVAR"** ou **"SAVE"**
3. Aguarde alguns segundos para salvar

---

## ✅ Verificar se Está Correto

Você deve ter nas configurações:

### Origens JavaScript autorizadas:
- ✅ `http://localhost:3000`
- ✅ `https://danubiapersonalizados.com.br`

### URIs de redirecionamento autorizados:
- ✅ `http://localhost:3000/api/auth/google`
- ✅ `https://danubiapersonalizados.com.br/api/auth/google`

---

## ⏱️ Aguardar Propagação

Após salvar, pode levar **5-10 minutos** para o Google processar as mudanças.

---

## 🧪 Testar

1. Aguarde 5-10 minutos após salvar
2. Acesse: `https://danubiapersonalizados.com.br/login`
3. Clique em **"Entrar com Google"**
4. Deve abrir o popup do Google normalmente

---

## 🆘 Se Ainda Não Funcionar

### Verificar no Console do Navegador:

1. Abra o site: `https://danubiapersonalizados.com.br/login`
2. Pressione **F12** (ou clique com botão direito → Inspecionar)
3. Vá na aba **Console**
4. Clique em **"Entrar com Google"**
5. Veja se aparece algum erro

**Erros comuns:**
- `"The given origin is not allowed"` → O domínio não foi adicionado corretamente
- `"redirect_uri_mismatch"` → A URI de redirecionamento não está correta
- `"invalid_client"` → O Client ID está errado

---

## 📝 Checklist

- [ ] Acessei o Google Cloud Console
- [ ] Encontrei o OAuth Client ID
- [ ] Adicionei `https://danubiapersonalizados.com.br` nas Origens JavaScript
- [ ] Adicionei `https://danubiapersonalizados.com.br/api/auth/google` nas URIs de Redirecionamento
- [ ] Salvei as alterações
- [ ] Aguardei 5-10 minutos
- [ ] Testei o login com Google

---

## 💡 Dica

Se você tiver múltiplos projetos no Google Cloud Console, certifique-se de estar no projeto correto que contém o OAuth Client ID que você está usando no site.

---

Me avise quando terminar e testar! 🚀

