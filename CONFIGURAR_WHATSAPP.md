# 📱 Como Configurar WhatsApp para Notificações

## ⚠️ IMPORTANTE

Para enviar mensagens WhatsApp automaticamente, você precisa de uma **API de WhatsApp**. Existem várias opções:

---

## 🎯 Opções de API WhatsApp

### 1. **Evolution API** (Recomendado - Gratuito)
- ✅ Gratuito e open-source
- ✅ Funciona com WhatsApp Web
- ✅ Fácil de configurar
- ⚠️ Precisa de servidor próprio ou usar serviço hospedado

**Como funciona:**
- Você conecta seu WhatsApp pessoal
- A API envia mensagens através da sua conta
- Funciona como se você estivesse enviando manualmente

**Onde usar:**
- Servidor próprio (VPS, servidor local)
- Serviços hospedados (Evolution API Cloud)

---

### 2. **Twilio WhatsApp API** (Pago)
- ✅ Confiável e profissional
- ✅ Suporte oficial
- ⚠️ Pago (cobrança por mensagem)
- ⚠️ Precisa de número de telefone aprovado

**Preço:** ~R$ 0,10 por mensagem

---

### 3. **Chat API** (Pago)
- ✅ Fácil de usar
- ⚠️ Pago
- ⚠️ Precisa de número de telefone

**Preço:** ~R$ 0,15 por mensagem

---

### 4. **WhatsApp Business API** (Oficial - Complexo)
- ✅ Oficial do WhatsApp
- ⚠️ Processo de aprovação demorado
- ⚠️ Caro para começar
- ⚠️ Requer empresa registrada

---

## 🚀 Recomendação: Evolution API (Gratuito)

### Opção A: Usar Serviço Hospedado (Mais Fácil)

1. **Evolution API Cloud** (https://evolution-api.com)
   - Crie uma conta
   - Conecte seu WhatsApp
   - Copie a URL da API e o Token
   - Adicione no `.env`:

```env
WHATSAPP_API_URL="https://sua-instancia.evolution-api.com"
WHATSAPP_API_TOKEN="seu-token-aqui"
```

### Opção B: Instalar no Seu Servidor (Avançado)

1. Instale Docker no seu servidor
2. Execute:
```bash
docker run -d --name evolution-api \
  -p 8080:8080 \
  -e AUTHENTICATION_API_KEY=seu-token-seguro \
  atendai/evolution-api:latest
```

3. Configure no `.env`:
```env
WHATSAPP_API_URL="http://seu-servidor:8080"
WHATSAPP_API_TOKEN="seu-token-seguro"
```

---

## 📋 Configuração no .env

Depois de escolher uma API, adicione no arquivo `.env`:

```env
# WhatsApp (para notificações)
WHATSAPP_ADMIN_PHONE="45988353357"  # Seu número (já configurado)
WHATSAPP_API_URL="https://sua-api.com"  # URL da API escolhida
WHATSAPP_API_TOKEN="seu-token-aqui"  # Token da API
```

---

## ✅ Como Testar

1. Configure as variáveis no `.env`
2. Reinicie o servidor
3. Faça um pedido de teste
4. Verifique se as mensagens chegam

---

## 🔍 Verificar se Está Funcionando

As mensagens aparecem no console do servidor:
- ✅ Se configurado: `WhatsApp enviado: {...}`
- ⚠️ Se não configurado: `WhatsApp não configurado. Mensagem: ...`

---

## 💡 Alternativa Temporária (Sem API)

Se não quiser configurar agora, o sistema ainda funciona:
- ✅ Emails funcionam normalmente
- ✅ WhatsApp não será enviado (mas não quebra nada)
- ✅ Você pode ver as mensagens no console do servidor

---

## 🆘 Precisa de Ajuda?

1. **Evolution API**: https://doc.evolution-api.com
2. **Twilio**: https://www.twilio.com/docs/whatsapp
3. **Chat API**: https://chat-api.com

---

## 📝 Resumo

**Para WhatsApp funcionar, você precisa:**
1. ✅ Escolher uma API (recomendado: Evolution API)
2. ✅ Obter URL e Token da API
3. ✅ Adicionar no `.env`
4. ✅ Reiniciar o servidor

**Se não configurar:**
- ⚠️ WhatsApp não será enviado
- ✅ Sistema continua funcionando normalmente
- ✅ Emails funcionam normalmente

