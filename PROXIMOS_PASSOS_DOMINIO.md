# 🎉 Build Funcionou! Próximos Passos

## ✅ Status Atual
- ✅ Código no GitHub
- ✅ Deploy no Vercel funcionando
- ✅ Site acessível em: `danubia-nantes-site.vercel.app`

---

## 🌐 Passo 3: Adicionar Domínio no Vercel

### 1. Acessar Configurações do Domínio

1. **No Vercel**, vá para o seu projeto
2. Clique em **Settings** (Configurações)
3. No menu lateral, clique em **Domains** (Domínios)

### 2. Adicionar Domínio

1. Clique em **Add Domain** (Adicionar Domínio)
2. Digite: `danubiapersonalizados.com.br`
3. Clique em **Add**

### 3. Ver Registros DNS

O Vercel vai mostrar os registros DNS que você precisa configurar:

**Opção A: Usar Servidores DNS do Vercel (Recomendado - Mais Fácil)**

O Vercel vai mostrar algo como:
```
ns1.vercel-dns.com
ns2.vercel-dns.com
```

**Opção B: Usar Registros A/CNAME (Mais Controle)**

O Vercel vai mostrar:
- **Registro A:** IP (ex: `76.76.21.21`)
- **Registro CNAME:** `cname.vercel-dns.com`

---

## 🔧 Passo 4: Configurar DNS no Registro.br

### Opção 1: Usar Servidores DNS do Vercel (Recomendado)

1. **No Registro.br**, acesse seu domínio `danubiapersonalizados.com.br`
2. Clique em **"Alterar servidores DNS"**
3. Você verá campos para servidores DNS
4. **Cole os servidores que o Vercel forneceu:**
   ```
   ns1.vercel-dns.com
   ns2.vercel-dns.com
   ```
5. **Salve**

**Vantagem:** Vercel gerencia tudo automaticamente! ✅

### Opção 2: Configurar Endereçamento (Mais Controle)

1. **No Registro.br**, clique em **"Configurar endereçamento"**
2. Você verá uma tabela
3. **Adicione os registros que o Vercel forneceu:**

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

4. **Salve**

---

## ⏱️ Passo 5: Aguardar Propagação DNS

- ⏰ Pode levar de **1 a 48 horas**
- ⚡ Geralmente funciona em **1-2 horas**
- 🔍 Verifique em: https://dnschecker.org
  - Digite: `danubiapersonalizados.com.br`

---

## ✅ Passo 6: Verificar se Funcionou

1. Aguarde algumas horas
2. Acesse: `https://danubiapersonalizados.com.br`
3. Se carregar o site, está funcionando! ✅
4. Teste login com Google
5. Teste todas as funcionalidades

---

## 🔧 Passo 7: Atualizar Google OAuth

Depois que o domínio estiver funcionando:

1. Acesse: https://console.cloud.google.com/apis/credentials
2. Clique no seu OAuth Client ID
3. Em **Origens JavaScript autorizadas**, adicione:
   ```
   https://danubiapersonalizados.com.br
   https://www.danubiapersonalizados.com.br
   ```
4. Em **URIs de redirecionamento autorizados**, adicione:
   ```
   https://danubiapersonalizados.com.br
   https://www.danubiapersonalizados.com.br
   ```
5. **Salve**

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

- [ ] Domínio adicionado no Vercel
- [ ] DNS configurado no Registro.br
- [ ] Aguardou propagação DNS
- [ ] Site funcionando
- [ ] Google OAuth atualizado
- [ ] Testou todas as funcionalidades

---

## 🎯 Próximo Passo

**Agora você precisa:**
1. Adicionar domínio no Vercel
2. Configurar DNS no Registro.br
3. Aguardar propagação
4. Testar o site!

---

**Me avise quando:**
- ✅ Adicionar domínio no Vercel
- ✅ Configurar DNS no Registro.br
- ✅ Site funcionando

Posso ajudar em qualquer passo! 😊

