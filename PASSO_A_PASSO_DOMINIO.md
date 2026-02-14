# 🌐 Passo a Passo: Comprar e Configurar Domínio

## 📋 Parte 1: Comprar o Domínio

### Opção 1: Registro.br (Recomendado para .com.br)

#### Passo 1: Escolher o Domínio
1. Acesse: https://registro.br
2. Na página inicial, digite o domínio desejado (ex: `danubianantes`)
3. Selecione a extensão `.com.br`
4. Clique em **Pesquisar**

#### Passo 2: Verificar Disponibilidade
- Se estiver disponível, aparecerá o preço (~R$ 40/ano)
- Se não estiver, tente outras variações:
  - `danubianantespersonalizados.com.br`
  - `danubianantes.com.br`
  - `danubia-nantes.com.br`

#### Passo 3: Comprar
1. Clique em **Adicionar ao carrinho**
2. Crie uma conta no Registro.br (se não tiver)
3. Preencha seus dados:
   - Nome completo
   - CPF/CNPJ
   - Email
   - Telefone
   - Endereço
4. Escolha a forma de pagamento (cartão ou boleto)
5. Finalize a compra

#### Passo 4: Confirmar Email
- Você receberá um email de confirmação
- Clique no link para ativar o domínio
- Aguarde até 24 horas para propagação

---

### Opção 2: Namecheap (Para .com, .net, etc.)

#### Passo 1: Acessar
1. Vá para: https://www.namecheap.com
2. No campo de busca, digite o domínio desejado
3. Clique em **Search**

#### Passo 2: Escolher Domínio
- Veja os preços e disponibilidade
- `.com` geralmente custa ~US$ 10-15/ano
- Clique em **Add to Cart**

#### Passo 3: Criar Conta
1. Clique em **Sign Up** (criar conta)
2. Preencha:
   - Email
   - Senha
   - Nome
3. Confirme o email

#### Passo 4: Finalizar Compra
1. Vá para o carrinho
2. Escolha período (1 ano é o mínimo)
3. Adicione proteção de privacidade (recomendado, ~US$ 3/ano)
4. Escolha forma de pagamento (cartão internacional)
5. Complete a compra

---

## 📋 Parte 2: Configurar DNS (Apontar para seu Servidor)

### Se você vai hospedar em VPS/Servidor próprio:

#### No Registro.br:
1. Acesse: https://registro.br
2. Faça login
3. Vá em **Meus Domínios**
4. Clique no domínio comprado
5. Vá em **DNS**
6. Configure os registros:
   - **Tipo A**: Aponta para o IP do servidor
     - Nome: `@` (ou deixe vazio)
     - Valor: `SEU_IP_DO_SERVIDOR` (ex: `192.168.0.67`)
   - **Tipo CNAME**: Para www
     - Nome: `www`
     - Valor: `seu-dominio.com.br`

#### No Namecheap:
1. Acesse: https://ap.www.namecheap.com/domains/list/
2. Clique em **Manage** ao lado do domínio
3. Vá em **Advanced DNS**
4. Adicione registros:
   - **A Record**:
     - Host: `@`
     - Value: `SEU_IP_DO_SERVIDOR`
     - TTL: Automatic
   - **CNAME Record**:
     - Host: `www`
     - Value: `seu-dominio.com`
     - TTL: Automatic

---

## 📋 Parte 3: Configurar no Projeto

### Passo 1: Atualizar .env

Abra o arquivo `.env` e atualize:

```env
NEXT_PUBLIC_SITE_URL=https://seu-dominio.com.br
```

**Importante:** Use `https://` se tiver SSL, ou `http://` se não tiver ainda.

### Passo 2: Configurar Google OAuth

1. Acesse: https://console.cloud.google.com/apis/credentials
2. Clique no seu OAuth Client ID
3. Em **Origens JavaScript autorizadas**, adicione:
   ```
   https://seu-dominio.com.br
   https://www.seu-dominio.com.br
   ```
4. Em **URIs de redirecionamento autorizados**, adicione:
   ```
   https://seu-dominio.com.br
   https://www.seu-dominio.com.br
   ```
5. Salve

### Passo 3: Configurar SSL/HTTPS (Gratuito com Let's Encrypt)

Se você vai hospedar em servidor próprio (VPS), instale o Certbot:

```bash
# Ubuntu/Debian
sudo apt update
sudo apt install certbot python3-certbot-nginx

# Gerar certificado
sudo certbot --nginx -d seu-dominio.com.br -d www.seu-dominio.com.br
```

Se vai usar serviços como Vercel, Netlify, ou Railway, eles já fornecem SSL automaticamente!

---

## 📋 Parte 4: Hospedar o Site

### Opção 1: Vercel (Recomendado - Gratuito)

1. Acesse: https://vercel.com
2. Faça login com GitHub
3. Clique em **Add New Project**
4. Conecte seu repositório GitHub
5. Configure:
   - Framework: Next.js
   - Build Command: `npm run build`
   - Output Directory: `.next`
6. Adicione variáveis de ambiente do `.env`
7. Clique em **Deploy**
8. Depois, vá em **Settings** → **Domains**
9. Adicione seu domínio
10. Configure os DNS conforme instruções da Vercel

### Opção 2: Netlify

1. Acesse: https://www.netlify.com
2. Faça login
3. Arraste a pasta `out` (após build) ou conecte GitHub
4. Configure domínio em **Domain settings**
5. SSL é automático!

### Opção 3: Servidor Próprio (VPS)

1. Contrate um VPS (DigitalOcean, AWS, etc.)
2. Instale Node.js e PM2
3. Configure Nginx como proxy reverso
4. Configure SSL com Let's Encrypt
5. Configure DNS para apontar para o IP do VPS

---

## 📋 Parte 5: Testar

1. Aguarde propagação DNS (pode levar até 48 horas, geralmente 1-2 horas)
2. Acesse: `https://seu-dominio.com.br`
3. Teste login com Google
4. Teste todas as funcionalidades

---

## 💡 Dicas Importantes

### Escolha do Domínio
- ✅ Use `.com.br` se for negócio brasileiro
- ✅ Use `.com` se quiser alcance internacional
- ✅ Evite hífens e números
- ✅ Seja curto e memorável
- ✅ Relacionado ao negócio

### Segurança
- ✅ Sempre use HTTPS (SSL)
- ✅ Configure proteção de privacidade no domínio
- ✅ Mantenha o domínio renovado

### Custos Anuais
- `.com.br`: ~R$ 40/ano
- `.com`: ~US$ 10-15/ano
- Proteção privacidade: ~US$ 3-5/ano
- Hospedagem Vercel: **GRATUITO** (plano básico)

---

## 🚀 Próximos Passos Após Comprar

1. ✅ Configurar DNS
2. ✅ Atualizar `.env`
3. ✅ Configurar Google OAuth
4. ✅ Fazer deploy do site
5. ✅ Configurar SSL
6. ✅ Testar tudo!

---

## ❓ Precisa de Ajuda?

Se tiver dúvidas em algum passo, me avise! Posso ajudar com:
- Escolha do domínio
- Configuração DNS
- Deploy do site
- Configuração SSL

