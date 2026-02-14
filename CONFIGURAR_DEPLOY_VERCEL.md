# ⚙️ Configurar Deploy no Vercel - Passo a Passo

## 📍 Você está na tela de configuração

### ✅ O que já está configurado:
- ✅ Repositório: `danubia-nantes-site`
- ✅ Framework: Next.js (detectado automaticamente)
- ✅ Diretório Raiz: `./`

---

## 🔧 Passo 1: Adicionar Variáveis de Ambiente

**⚠️ MUITO IMPORTANTE:** Não pule este passo!

1. **Clique em:** `> Variáveis de ambiente` (para expandir)

2. **Você verá campos para adicionar variáveis**

3. **Adicione cada variável uma por uma:**

   **Variável 1:**
   - **Nome:** `DATABASE_URL`
   - **Valor:** `file:./prisma/dev.db`
   - Marque: ✅ Production, ✅ Preview, ✅ Development
   - Clique em **"Adicionar"**

   **Variável 2:**
   - **Nome:** `JWT_SECRET`
   - **Valor:** (pegue do seu arquivo `.env` local - é uma string longa)
   - Marque: ✅ Production, ✅ Preview, ✅ Development
   - Clique em **"Adicionar"**

   **Variável 3:**
   - **Nome:** `ADMIN_EMAIL`
   - **Valor:** `victornantes509@gmail.com`
   - Marque: ✅ Production, ✅ Preview, ✅ Development
   - Clique em **"Adicionar"**

   **Variável 4:**
   - **Nome:** `MERCADOPAGO_ACCESS_TOKEN`
   - **Valor:** (pegue do seu `.env` local)
   - Marque: ✅ Production, ✅ Preview, ✅ Development
   - Clique em **"Adicionar"**

   **Variável 5:**
   - **Nome:** `GOOGLE_CLIENT_ID`
   - **Valor:** (pegue do seu `.env` local)
   - Marque: ✅ Production, ✅ Preview, ✅ Development
   - Clique em **"Adicionar"**

   **Variável 6:**
   - **Nome:** `GOOGLE_CLIENT_SECRET`
   - **Valor:** (pegue do seu `.env` local)
   - Marque: ✅ Production, ✅ Preview, ✅ Development
   - Clique em **"Adicionar"**

   **Variável 7:**
   - **Nome:** `EMAIL_USER`
   - **Valor:** `vnantesdecastro@gmail.com`
   - Marque: ✅ Production, ✅ Preview, ✅ Development
   - Clique em **"Adicionar"**

   **Variável 8:**
   - **Nome:** `EMAIL_PASS`
   - **Valor:** (pegue do seu `.env` local - a senha do Google App Password)
   - Marque: ✅ Production, ✅ Preview, ✅ Development
   - Clique em **"Adicionar"**

   **Variável 9:**
   - **Nome:** `NEXT_PUBLIC_SITE_URL`
   - **Valor:** `https://danubiapersonalizados.com.br`
   - Marque: ✅ Production, ✅ Preview, ✅ Development
   - Clique em **"Adicionar"**

---

## 🔍 Passo 2: Verificar Configurações (Opcional)

1. **Clique em:** `> Configurações de compilação e saída` (se quiser verificar)

2. **Deve estar assim:**
   - **Comando de compilação:** `npm run build`
   - **Diretório de saída:** `.next`
   - **Comando de instalação:** `npm install`

   **Não precisa mudar nada!**

---

## 🚀 Passo 3: Fazer Deploy

1. **Role a página até o final**

2. **Você verá o botão grande:** `Implantar` (ou "Deploy")

3. **Clique em "Implantar"**

4. **Aguarde o build:**
   - Pode levar 2-5 minutos
   - Você verá o progresso em tempo real
   - Não feche a página!

5. **Quando terminar:**
   - ✅ Verá "Deployment successful!"
   - Terá um link: `danubia-nantes-site.vercel.app`
   - Clique no link para ver seu site funcionando!

---

## ⚠️ IMPORTANTE: Banco de Dados

**SQLite (`file:./prisma/dev.db`) não funciona bem em produção!**

Por enquanto, vamos usar para testar, mas depois você precisa migrar para:
- **PlanetScale** (gratuito) - Recomendado
- **Supabase** (gratuito)
- **Vercel Postgres** (pago)

---

## 🆘 Problemas?

### Não consigo adicionar variáveis
- Certifique-se de clicar em "Adicionar" após preencher cada variável
- Verifique se marcou os ambientes (Production, Preview, Development)

### Erro no build
- Verifique se todas as variáveis foram adicionadas
- Verifique se os valores estão corretos (sem espaços extras)
- Veja os logs de erro no Vercel

### Site não carrega
- Aguarde alguns minutos após o deploy
- Verifique os logs no Vercel
- Pode ser problema com SQLite (normal em produção)

---

## ✅ Checklist Antes de Deploy

- [ ] Todas as 9 variáveis de ambiente adicionadas
- [ ] Cada variável marcada para Production, Preview e Development
- [ ] Nome do projeto: `danubia-nantes-site`
- [ ] Framework: Next.js
- [ ] Diretório raiz: `./`

---

## 🎯 Próximo Passo

Depois que o deploy funcionar:
1. Testar o site no link do Vercel
2. Adicionar domínio `danubiapersonalizados.com.br` no Vercel
3. Configurar DNS no Registro.br

---

**Me avise quando:**
- ✅ Adicionar todas as variáveis
- ✅ Clicar em "Implantar"
- ✅ Ver o resultado do deploy

Posso ajudar em qualquer passo! 😊

