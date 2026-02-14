# 📧📱 Configurar Notificações - Email e WhatsApp

## ✅ O que foi implementado:

1. ✅ **Sistema de notificações por Email** (usando Nodemailer)
2. ✅ **Sistema de notificações por WhatsApp**
3. ✅ **Templates de email** formatados e bonitos
4. ✅ **Mensagens WhatsApp** formatadas

## 🔧 Configuração Necessária:

### 1. Configurar Email (Gmail)

#### Passo 1: Gerar Senha de App no Gmail

1. Acesse: https://myaccount.google.com/
2. Vá em **"Segurança"**
3. Ative a **"Verificação em duas etapas"** (se ainda não tiver)
4. Vá em **"Senhas de app"** ou **"App passwords"**
5. Clique em **"Selecionar app"** > **"Email"**
6. Clique em **"Selecionar dispositivo"** > **"Outro"**
7. Digite: "Danubia Nantes Site"
8. Clique em **"Gerar"**
9. **Copie a senha** gerada (16 caracteres, sem espaços)

#### Passo 2: Adicionar no .env

Abra o arquivo `.env` e configure:

```env
EMAIL_HOST="smtp.gmail.com"
EMAIL_PORT="587"
EMAIL_USER="victornantes509@gmail.com"
EMAIL_PASS="sua-senha-de-app-aqui"
```

⚠️ **IMPORTANTE:** Use a **senha de app** gerada, NÃO a senha normal do Gmail!

---

### 2. Configurar WhatsApp (Opcional - para usar depois)

O sistema está preparado para WhatsApp, mas você precisa configurar uma API. Opções:

#### Opção A: Evolution API (Recomendado - Gratuito)

1. Acesse: https://evolution-api.com/
2. Crie uma conta
3. Configure uma instância
4. Copie a URL da API e o Token
5. Adicione no `.env`:

```env
WHATSAPP_ADMIN_PHONE="45988353357"
WHATSAPP_API_URL="https://sua-url-evolution-api.com"
WHATSAPP_API_TOKEN="seu-token-aqui"
```

#### Opção B: Twilio WhatsApp (Pago)

1. Acesse: https://www.twilio.com/
2. Crie uma conta
3. Configure WhatsApp Sandbox
4. Adicione no `.env`

#### Opção C: Outras APIs

- https://wppconnect.io/
- https://chat-api.com/

**Para testar sem API:**
- As mensagens serão apenas logadas no console
- O sistema continua funcionando normalmente

---

## 📋 O que acontece quando um pedido é criado:

### Para o Admin (você):

1. **Email recebido em:** `victornantes509@gmail.com`
   - Assunto: `🛒 Novo Pedido #DNXXXXX - Danúbia Nantes`
   - Email formatado com todos os detalhes do pedido

2. **WhatsApp enviado para:** `45 988353357`
   - Mensagem formatada com todos os detalhes do pedido

---

## 🧪 Como Testar:

### Teste 1: Criar um Pedido de Teste

1. Acesse o site
2. Adicione produtos ao carrinho
3. Complete o checkout
4. Verifique:
   - ✅ Email chegou na caixa de entrada
   - ✅ WhatsApp foi enviado (se configurado)

### Teste 2: Verificar Logs

No terminal do servidor Next.js, você verá:
- `Email enviado: [ID]` - se email foi enviado
- `WhatsApp enviado: [dados]` - se WhatsApp foi enviado
- Mensagens de erro caso algo não funcione

---

## ⚠️ Troubleshooting:

### Email não está sendo enviado:

1. **Verifique se a senha de app está correta**
   - Use a senha de app, não a senha normal
   - A senha tem 16 caracteres, sem espaços

2. **Verifique se a verificação em duas etapas está ativa**
   - Necessário para gerar senha de app

3. **Verifique os logs do servidor**
   - Erros aparecerão no console

4. **Teste com outro provedor** (se Gmail não funcionar):
   - Outlook: `smtp-mail.outlook.com` (porta 587)
   - SendGrid: use suas credenciais
   - Resend: API key

### WhatsApp não está sendo enviado:

- Se não configurar a API, as mensagens serão apenas logadas
- O sistema continua funcionando normalmente
- Você pode configurar depois quando quiser

---

## 📧 Templates de Email Criados:

1. **Email de Novo Pedido (Admin)**
   - Formatação bonita com HTML
   - Todas as informações do pedido
   - Fácil de ler

2. **Email de Código de Rastreamento (Cliente)**
   - Pronto para usar quando implementar área do cliente
   - Formatação profissional

---

## 🎯 Próximos Passos:

1. ✅ Configure o email (gerar senha de app Gmail)
2. ⏳ Configure WhatsApp (opcional, quando quiser)
3. ⏳ Teste criando um pedido
4. ⏳ Implemente envio de código de rastreamento (próxima funcionalidade)

---

## 💡 Dica:

Se quiser testar sem configurar email agora, o sistema vai apenas logar no console. Você pode configurar depois!

**O mais importante é configurar o email para receber notificações dos pedidos.**




