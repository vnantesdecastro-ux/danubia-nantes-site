# Atualizar Domínio no Google OAuth e Mercado Pago

Após configurar o domínio `danubiapersonalizados.com.br`, você precisa atualizar as configurações no Google OAuth e no Mercado Pago.

---

## 1. Google OAuth (Google Cloud Console)

### Passo 1: Acessar o Google Cloud Console
1. Acesse: https://console.cloud.google.com/
2. Selecione o projeto que contém o OAuth Client ID
3. Vá em **APIs e Serviços** → **Credenciais**

### Passo 2: Editar o OAuth Client ID
1. Clique no OAuth Client ID que você está usando
2. Na seção **"Origens JavaScript autorizadas"**, adicione:
   ```
   https://danubiapersonalizados.com.br
   ```

3. Na seção **"URIs de redirecionamento autorizados"**, adicione:
   ```
   https://danubiapersonalizados.com.br/api/auth/google
   ```

4. Clique em **SALVAR**

### Passo 3: Verificar
- Certifique-se de que tanto `http://localhost:3000` quanto `https://danubiapersonalizados.com.br` estão nas listas
- Isso permite que o login funcione tanto localmente quanto em produção

---

## 2. Mercado Pago

### Passo 1: Acessar o Mercado Pago
1. Acesse: https://www.mercadopago.com.br/developers/panel
2. Faça login na sua conta
3. Vá em **Suas integrações** → Selecione sua aplicação

### Passo 2: Configurar Webhook
1. Procure pela seção **"Webhooks"** ou **"Notificações"**
2. Adicione a URL de notificação:
   ```
   https://danubiapersonalizados.com.br/api/payment/webhook
   ```

3. Salve as alterações

### Passo 3: Verificar no Código
O código já está preparado para usar a variável `NEXT_PUBLIC_SITE_URL`, então você só precisa atualizar no Vercel (veja passo 3 abaixo).

---

## 3. Variáveis de Ambiente no Vercel

### Passo 1: Acessar o Vercel
1. Acesse: https://vercel.com/dashboard
2. Selecione o projeto `danubia-nantes-site`
3. Vá em **Settings** → **Environment Variables**

### Passo 2: Atualizar `NEXT_PUBLIC_SITE_URL`
1. Procure pela variável `NEXT_PUBLIC_SITE_URL`
2. Atualize o valor para:
   ```
   https://danubiapersonalizados.com.br
   ```

3. Clique em **Save**

### Passo 3: Fazer Redeploy (Opcional)
1. Vá em **Deployments**
2. Clique nos três pontos (...) do último deploy
3. Selecione **Redeploy**
4. Isso garante que a nova variável seja aplicada

---

## 4. Verificar se Está Funcionando

### Google OAuth:
1. Acesse: `https://danubiapersonalizados.com.br/login`
2. Clique em "Entrar com Google"
3. Se redirecionar corretamente e fazer login, está funcionando ✅

### Mercado Pago:
1. Faça um pedido de teste no site
2. Complete o pagamento
3. Verifique se o webhook recebe a notificação (verifique os logs no Vercel)
4. Se o status do pedido atualizar automaticamente, está funcionando ✅

---

## Resumo das URLs a Adicionar

### Google OAuth:
- **Origens JavaScript autorizadas:**
  - `https://danubiapersonalizados.com.br`
  
- **URIs de redirecionamento autorizados:**
  - `https://danubiapersonalizados.com.br/api/auth/google`

### Mercado Pago:
- **URL de Webhook:**
  - `https://danubiapersonalizados.com.br/api/payment/webhook`

### Vercel:
- **Variável de Ambiente:**
  - `NEXT_PUBLIC_SITE_URL` = `https://danubiapersonalizados.com.br`

---

## ⚠️ Importante

- Aguarde a propagação DNS completar (cerca de 2 horas) antes de testar
- Mantenha as URLs do `localhost` também configuradas para desenvolvimento local
- Após atualizar, pode levar alguns minutos para as mudanças entrarem em vigor

