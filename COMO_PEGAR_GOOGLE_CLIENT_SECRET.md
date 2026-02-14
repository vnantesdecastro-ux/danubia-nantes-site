# 🔑 Como Pegar GOOGLE_CLIENT_SECRET

## 📍 Passo a Passo

### Passo 1: Acessar Google Cloud Console

1. **Acesse:** https://console.cloud.google.com/
2. **Faça login** com a mesma conta Google que você usou para criar o OAuth Client ID

---

### Passo 2: Selecionar o Projeto

1. **No topo da página**, você verá um dropdown com o nome do projeto
2. **Clique no dropdown** e selecione o projeto onde você criou o OAuth Client ID
3. Se não souber qual projeto, tente encontrar pelo nome ou crie um novo

---

### Passo 3: Ir para Credenciais

1. **No menu lateral esquerdo**, procure por:
   - **APIs e Serviços** → **Credenciais**
   - Ou clique diretamente: https://console.cloud.google.com/apis/credentials

2. **Você verá uma lista de credenciais**

---

### Passo 4: Encontrar o OAuth Client ID

1. **Procure na lista** por:
   - O nome que você deu (ex: "Danubia Nantes Site")
   - Ou pelo Client ID: `646265205739-bf8rht374a5qlict9r707va74p3ibpma.apps.googleusercontent.com`

2. **Clique no OAuth Client ID** (não é o Client Secret ainda!)

---

### Passo 5: Ver o Client Secret

1. **Na página que abrir**, você verá:
   - **Nome do cliente OAuth**
   - **ID do cliente** (o que você já tem)
   - **Segredo do cliente** ← **AQUI ESTÁ!**

2. **O Client Secret** aparece como:
   - Um campo com o valor oculto (mostra apenas alguns caracteres)
   - Um botão de **"Mostrar"** ou ícone de olho 👁️

3. **Clique em "Mostrar"** para revelar o secret completo

4. **Copie o valor completo** (algo como: `GOCSPX-xxxxxxxxxxxxxxxxxxxxxxxxxxxxx`)

---

### Passo 6: Se Não Aparecer o Secret

Se você não ver o Client Secret ou ele estiver vazio:

#### Opção A: Criar um Novo Secret

1. **Na mesma página do OAuth Client ID**
2. **Procure por:** "Criar novo segredo" ou "Reset secret"
3. **Clique** e confirme
4. **Um novo secret será gerado**
5. **Copie imediatamente** (você só vê uma vez!)

#### Opção B: Criar Novo OAuth Client ID

Se não conseguir encontrar:

1. **Na página de Credenciais**, clique em **"+ Criar Credenciais"**
2. Escolha **"ID do cliente OAuth"**
3. Configure:
   - **Tipo:** Aplicativo da Web
   - **Nome:** Danubia Nantes Site
   - **Origens JavaScript autorizadas:**
     - `http://localhost:3000`
     - `https://danubiapersonalizados.com.br`
   - **URIs de redirecionamento:**
     - `http://localhost:3000`
     - `https://danubiapersonalizados.com.br`
4. **Clique em "Criar"**
5. **Você verá o Client ID e Client Secret**
6. **Copie ambos!**

---

## ✅ Depois de Pegar

1. **Volte para o Vercel**
2. **Adicione a variável:**
   - **Nome:** `GOOGLE_CLIENT_SECRET`
   - **Valor:** (cole o secret que você copiou)
   - Marque: ✅ Production, ✅ Preview, ✅ Development
   - Clique em **"Adicionar"**

---

## 🆘 Problemas?

### Não consigo acessar o Google Cloud Console
- Certifique-se de estar logado com a conta correta
- Verifique se tem permissão no projeto

### Não vejo o Client Secret
- Pode ter sido criado sem secret (raro)
- Crie um novo OAuth Client ID

### Não encontro o projeto
- Procure na lista de projetos
- Ou crie um novo projeto e um novo OAuth Client ID

---

## 💡 Dica

O Client Secret geralmente começa com:
- `GOCSPX-` (novos)
- Ou uma string longa sem prefixo

---

**Me avise quando conseguir pegar o secret!** 😊

