# 🚀 Como Importar Projeto no Vercel

## 📍 Você está na página de criar projeto

### Passo 1: Instalar Aplicativo GitHub

1. **Na seção "Importar repositório Git"**, você verá:
   - Uma mensagem: "Instale o aplicativo GitHub para as contas das quais deseja importar para continuar."
   - Um botão preto com ícone do GitHub e texto "Instalar"

2. **Clique no botão "Instalar"**

3. **Você será redirecionado para o GitHub:**
   - Vai pedir autorização para o Vercel acessar seus repositórios
   - Escolha quais repositórios dar acesso:
     - ✅ **Todos os repositórios** (recomendado)
     - Ou apenas repositórios específicos
   - Clique em **"Instalar"** ou **"Authorize"**

4. **Voltará automaticamente para o Vercel**

---

### Passo 2: Selecionar Repositório

Depois de instalar o aplicativo GitHub:

1. **Na seção "Importar repositório Git"**, você verá seus repositórios

2. **Procure por:** `danubia-nantes-site`

3. **Clique no repositório** `danubia-nantes-site`

---

### Passo 3: Configurar Projeto

Depois de selecionar o repositório:

1. **Framework Preset:** Deve detectar automaticamente "Next.js" ✅
2. **Root Directory:** Deixe `./` (padrão) ✅
3. **Build Command:** Deve estar `npm run build` ✅
4. **Output Directory:** Deve estar `.next` ✅

**Não precisa mudar nada, só verificar!**

---

### Passo 4: Adicionar Variáveis de Ambiente

**⚠️ IMPORTANTE:** Antes de fazer deploy, adicione as variáveis!

1. **Clique em "Environment Variables"** (ou "Variáveis de Ambiente")

2. **Adicione cada variável uma por uma:**

   **Nome:** `DATABASE_URL`  
   **Valor:** `file:./prisma/dev.db`  
   (Por enquanto, vamos usar SQLite. Depois migramos para banco real)

   **Nome:** `JWT_SECRET`  
   **Valor:** (o mesmo do seu `.env` local)

   **Nome:** `ADMIN_EMAIL`  
   **Valor:** `victornantes509@gmail.com`

   **Nome:** `MERCADOPAGO_ACCESS_TOKEN`  
   **Valor:** (o mesmo do seu `.env` local)

   **Nome:** `GOOGLE_CLIENT_ID`  
   **Valor:** (o mesmo do seu `.env` local)

   **Nome:** `GOOGLE_CLIENT_SECRET`  
   **Valor:** (o mesmo do seu `.env` local)

   **Nome:** `EMAIL_USER`  
   **Valor:** `vnantesdecastro@gmail.com`

   **Nome:** `EMAIL_PASS`  
   **Valor:** (a senha do Google App Password do seu `.env`)

   **Nome:** `NEXT_PUBLIC_SITE_URL`  
   **Valor:** `https://danubiapersonalizados.com.br`

3. **Para cada variável:**
   - Clique em "Add" ou "Adicionar"
   - Marque os ambientes: ✅ Production, ✅ Preview, ✅ Development

---

### Passo 5: Fazer Deploy

1. **Verifique se todas as variáveis estão adicionadas**

2. **Clique em "Deploy"** (botão no final da página)

3. **Aguarde o build:**
   - Pode levar 2-5 minutos
   - Você verá o progresso em tempo real

4. **Quando terminar:**
   - ✅ Verá "Deployment successful!"
   - Terá um link: `danubia-nantes-site.vercel.app`
   - Clique no link para ver o site!

---

## ⚠️ IMPORTANTE: Banco de Dados

**SQLite não funciona bem em produção no Vercel!**

Por enquanto, vamos fazer deploy com SQLite para testar, mas depois você precisa migrar para:
- **PlanetScale** (gratuito) - Recomendado
- **Supabase** (gratuito)
- **Vercel Postgres** (pago)

---

## 🎯 Próximo Passo

Depois que o deploy funcionar:
1. Testar o site no link do Vercel
2. Adicionar domínio `danubiapersonalizados.com.br` no Vercel
3. Configurar DNS no Registro.br

---

## 🆘 Problemas?

### Não aparece o repositório
- Verifique se instalou o aplicativo GitHub
- Verifique se autorizou o acesso aos repositórios

### Erro no build
- Verifique se todas as variáveis de ambiente estão configuradas
- Verifique os logs de erro no Vercel

### Site não carrega
- Aguarde alguns minutos após o deploy
- Verifique os logs no Vercel

---

Me avise quando:
1. ✅ Instalar o aplicativo GitHub
2. ✅ Selecionar o repositório
3. ✅ Adicionar as variáveis
4. ✅ Fazer o deploy

Posso ajudar em qualquer passo! 😊

