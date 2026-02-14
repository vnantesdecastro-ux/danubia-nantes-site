# 🔧 Como Configurar DNS no Registro.br

## 📍 Onde você vai hospedar o site?

Antes de configurar, você precisa decidir onde o site vai ficar hospedado:

### Opção 1: Vercel (Recomendado - Gratuito)
- ✅ Fácil de usar
- ✅ SSL automático (HTTPS)
- ✅ Deploy automático do GitHub
- ✅ Gratuito para começar

### Opção 2: Netlify
- ✅ Similar ao Vercel
- ✅ SSL automático
- ✅ Gratuito

### Opção 3: Servidor Próprio (VPS)
- ⚠️ Mais complexo
- ⚠️ Precisa configurar SSL manualmente
- ✅ Mais controle

---

## 🎯 Configuração para Vercel (Recomendado)

### Passo 1: Fazer Deploy no Vercel

1. Acesse: https://vercel.com
2. Faça login com GitHub
3. Clique em **Add New Project**
4. Conecte seu repositório do GitHub
5. Configure:
   - Framework: **Next.js**
   - Build Command: `npm run build`
   - Output Directory: `.next`
6. Adicione todas as variáveis do `.env`:
   - `DATABASE_URL`
   - `JWT_SECRET`
   - `ADMIN_EMAIL`
   - `MERCADOPAGO_ACCESS_TOKEN`
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`
   - `EMAIL_USER`
   - `EMAIL_PASS`
   - `NEXT_PUBLIC_SITE_URL` (coloque: `https://seu-dominio.com.br`)
7. Clique em **Deploy**

### Passo 2: Adicionar Domínio no Vercel

1. Depois do deploy, vá em **Settings** → **Domains**
2. Clique em **Add Domain**
3. Digite seu domínio: `seu-dominio.com.br`
4. Clique em **Add**
5. O Vercel vai mostrar os registros DNS que você precisa configurar

### Passo 3: Configurar no Registro.br

No Registro.br, você tem duas opções:

#### Opção A: Usar Servidores DNS do Vercel (Mais Fácil)

1. No Registro.br, clique em **"Alterar servidores DNS"**
2. Você verá campos para servidores DNS
3. O Vercel vai te dar servidores como:
   ```
   ns1.vercel-dns.com
   ns2.vercel-dns.com
   ```
4. Cole esses servidores nos campos
5. Salve

**Vantagem:** Vercel gerencia tudo automaticamente!

#### Opção B: Configurar Endereçamento (Mais Controle)

1. No Registro.br, clique em **"Configurar endereçamento"**
2. Você verá uma tabela com registros DNS
3. Adicione os seguintes registros:

**Registro A (para domínio principal):**
- **Nome:** `@` (ou deixe vazio)
- **Tipo:** `A`
- **Valor:** O IP que o Vercel te deu (geralmente algo como `76.76.21.21`)
- **TTL:** `3600` (ou padrão)

**Registro CNAME (para www):**
- **Nome:** `www`
- **Tipo:** `CNAME`
- **Valor:** `cname.vercel-dns.com` (ou o que o Vercel indicar)
- **TTL:** `3600` (ou padrão)

4. Salve as alterações

---

## 🎯 Configuração para Netlify

### Passo 1: Deploy no Netlify

1. Acesse: https://www.netlify.com
2. Faça login
3. Arraste a pasta do projeto ou conecte GitHub
4. Configure as variáveis de ambiente
5. Faça deploy

### Passo 2: Adicionar Domínio

1. Vá em **Domain settings**
2. Clique em **Add custom domain**
3. Digite seu domínio
4. Netlify vai mostrar os registros DNS

### Passo 3: Configurar no Registro.br

No Registro.br, clique em **"Configurar endereçamento"** e adicione:

**Registro A:**
- **Nome:** `@`
- **Tipo:** `A`
- **Valor:** IP do Netlify (ex: `75.2.60.5`)

**Registro CNAME:**
- **Nome:** `www`
- **Tipo:** `CNAME`
- **Valor:** `seu-site.netlify.app`

---

## 🎯 Configuração para Servidor Próprio (VPS)

Se você tem um servidor próprio com IP fixo:

1. No Registro.br, clique em **"Configurar endereçamento"**
2. Adicione:

**Registro A:**
- **Nome:** `@`
- **Tipo:** `A`
- **Valor:** `SEU_IP_DO_SERVIDOR` (ex: `192.168.0.67` - mas precisa ser IP público!)

**Registro A (para www):**
- **Nome:** `www`
- **Tipo:** `A`
- **Valor:** `MESMO_IP_DO_SERVIDOR`

**Importante:** O IP precisa ser **público**, não local! Se você está usando IP local (`192.168.x.x`), você precisa de um IP público do seu provedor de internet ou usar um serviço como Vercel/Netlify.

---

## 📝 Exemplo de Configuração Completa

Se você escolher Vercel, sua configuração DNS no Registro.br ficaria assim:

| Nome | Tipo | Valor | TTL |
|------|------|-------|-----|
| `@` | A | `76.76.21.21` | 3600 |
| `www` | CNAME | `cname.vercel-dns.com` | 3600 |

---

## ⏱️ Tempo de Propagação

- ⏰ Pode levar de **1 a 48 horas** para propagar
- ⚡ Geralmente funciona em **1-2 horas**
- 🔍 Você pode verificar em: https://dnschecker.org

---

## ✅ Como Verificar se Funcionou

1. Aguarde algumas horas
2. Acesse: `https://seu-dominio.com.br`
3. Se carregar o site, está funcionando! ✅
4. Se não carregar, aguarde mais um pouco (propagação DNS)

---

## 🆘 Precisa de Ajuda?

Me diga:
1. **Onde você vai hospedar?** (Vercel, Netlify, ou servidor próprio)
2. **Qual domínio você comprou?**
3. **Já fez o deploy?**

Com essas informações, te ajudo a preencher os campos exatos! 🚀

