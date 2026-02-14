# 🌐 Configuração: danubiapersonalizados.com.br

## 📋 Passo a Passo Completo

### ✅ Domínio Comprado
- **Domínio:** `danubiapersonalizados.com.br`
- **Registrador:** Registro.br

---

## 🚀 Parte 1: Preparar o Projeto para Deploy

### Passo 1: Verificar se está no GitHub

Se o projeto ainda não está no GitHub:

1. Acesse: https://github.com
2. Crie uma conta (se não tiver)
3. Clique em **New Repository**
4. Nome: `danubia-nantes-site`
5. Marque como **Private** (recomendado)
6. Clique em **Create repository**

### Passo 2: Enviar Código para GitHub

No terminal, execute:

```bash
cd C:\Users\victo\Desktop\danubia-nantes-site

# Inicializar git (se ainda não tiver)
git init

# Adicionar arquivos
git add .

# Fazer commit
git commit -m "Initial commit"

# Adicionar repositório remoto (substitua SEU_USUARIO)
git remote add origin https://github.com/SEU_USUARIO/danubia-nantes-site.git

# Enviar para GitHub
git branch -M main
git push -u origin main
```

---

## 🚀 Parte 2: Deploy no Vercel

### Passo 1: Criar Conta no Vercel

1. Acesse: https://vercel.com
2. Clique em **Sign Up**
3. Escolha **Continue with GitHub**
4. Autorize o Vercel a acessar seus repositórios

### Passo 2: Fazer Deploy

1. Clique em **Add New Project**
2. Selecione o repositório `danubia-nantes-site`
3. Clique em **Import**

### Passo 3: Configurar Build

O Vercel detecta Next.js automaticamente, mas verifique:

- **Framework Preset:** Next.js
- **Root Directory:** `./` (deixe padrão)
- **Build Command:** `npm run build` (deve estar automático)
- **Output Directory:** `.next` (deve estar automático)

### Passo 4: Adicionar Variáveis de Ambiente

Clique em **Environment Variables** e adicione TODAS as variáveis do seu `.env`:

```
DATABASE_URL=file:./prisma/dev.db
JWT_SECRET=seu-jwt-secret-aqui
ADMIN_EMAIL=victornantes509@gmail.com
MERCADOPAGO_ACCESS_TOKEN=seu-token-mercadopago
GOOGLE_CLIENT_ID=seu-google-client-id
GOOGLE_CLIENT_SECRET=seu-google-client-secret
EMAIL_USER=vnantesdecastro@gmail.com
EMAIL_PASS=sua-senha-app-google
NEXT_PUBLIC_SITE_URL=https://danubiapersonalizados.com.br
```

**⚠️ IMPORTANTE:**
- Para produção, você precisa de um banco de dados real (não SQLite local)
- Recomendo usar **PlanetScale** (gratuito) ou **Supabase** (gratuito)
- Ou usar **Vercel Postgres** (pago, mas integrado)

### Passo 5: Deploy

1. Clique em **Deploy**
2. Aguarde alguns minutos
3. Você terá um link temporário: `seu-projeto.vercel.app`

---

## 🌐 Parte 3: Configurar Domínio no Vercel

### Passo 1: Adicionar Domínio

1. No Vercel, vá em **Settings** → **Domains**
2. Clique em **Add Domain**
3. Digite: `danubiapersonalizados.com.br`
4. Clique em **Add**

### Passo 2: Ver Registros DNS

O Vercel vai mostrar os registros DNS que você precisa configurar:

**Opção A: Usar Servidores DNS do Vercel (Recomendado)**

O Vercel vai mostrar algo como:
```
ns1.vercel-dns.com
ns2.vercel-dns.com
```

**Opção B: Usar Registros A/CNAME**

O Vercel vai mostrar:
- **Registro A:** IP (ex: `76.76.21.21`)
- **Registro CNAME:** `cname.vercel-dns.com`

---

## 🔧 Parte 4: Configurar DNS no Registro.br

### Opção 1: Usar Servidores DNS do Vercel (Mais Fácil)

1. No Registro.br, acesse seu domínio
2. Clique em **"Alterar servidores DNS"**
3. Você verá campos para servidores DNS
4. Cole os servidores que o Vercel forneceu:
   ```
   ns1.vercel-dns.com
   ns2.vercel-dns.com
   ```
5. Salve

**Vantagem:** Vercel gerencia tudo automaticamente!

### Opção 2: Configurar Endereçamento (Mais Controle)

1. No Registro.br, clique em **"Configurar endereçamento"**
2. Você verá uma tabela
3. Adicione os registros que o Vercel forneceu:

**Registro A (para domínio principal):**
- **Nome:** `@` (ou deixe vazio)
- **Tipo:** `A`
- **Valor:** O IP que o Vercel forneceu (ex: `76.76.21.21`)
- **TTL:** `3600` (ou padrão)

**Registro CNAME (para www):**
- **Nome:** `www`
- **Tipo:** `CNAME`
- **Valor:** `cname.vercel-dns.com` (ou o que o Vercel indicar)
- **TTL:** `3600` (ou padrão)

4. Salve

---

## ⚙️ Parte 5: Atualizar Google OAuth

### Passo 1: Acessar Google Cloud Console

1. Vá para: https://console.cloud.google.com/apis/credentials
2. Clique no seu OAuth Client ID

### Passo 2: Adicionar Domínio

Em **Origens JavaScript autorizadas**, adicione:
```
https://danubiapersonalizados.com.br
https://www.danubiapersonalizados.com.br
```

Em **URIs de redirecionamento autorizados**, adicione:
```
https://danubiapersonalizados.com.br
https://www.danubiapersonalizados.com.br
```

### Passo 3: Salvar

Clique em **SALVAR**

---

## ⏱️ Parte 6: Aguardar Propagação

- ⏰ Pode levar de **1 a 48 horas**
- ⚡ Geralmente funciona em **1-2 horas**
- 🔍 Verifique em: https://dnschecker.org

Digite: `danubiapersonalizados.com.br`

---

## ✅ Parte 7: Verificar se Funcionou

1. Aguarde algumas horas
2. Acesse: `https://danubiapersonalizados.com.br`
3. Se carregar o site, está funcionando! ✅
4. Teste login com Google
5. Teste todas as funcionalidades

---

## 🆘 Problemas Comuns

### Site não carrega
- Aguarde mais tempo (propagação DNS)
- Verifique se os DNS estão corretos
- Verifique se o deploy no Vercel está funcionando

### Erro de SSL
- Vercel fornece SSL automaticamente
- Aguarde alguns minutos após configurar DNS

### Google OAuth não funciona
- Verifique se adicionou o domínio no Google Cloud Console
- Verifique se está usando `https://` (não `http://`)

---

## 📝 Checklist Final

- [ ] Projeto no GitHub
- [ ] Deploy no Vercel feito
- [ ] Variáveis de ambiente configuradas
- [ ] Domínio adicionado no Vercel
- [ ] DNS configurado no Registro.br
- [ ] Google OAuth atualizado
- [ ] Aguardou propagação DNS
- [ ] Testou o site funcionando

---

## 🚀 Próximo Passo

**Me diga qual parte você quer fazer primeiro:**
1. Enviar código para GitHub
2. Fazer deploy no Vercel
3. Configurar DNS no Registro.br

Posso te guiar passo a passo em qualquer uma delas! 💪

