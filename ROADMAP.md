# 🗺️ Roadmap do Projeto - Danúbia Nantes Personalizados

## 📊 Status Geral: 40% Completo

---

## ✅ CONCLUÍDO (40%)

### ✅ Infraestrutura
- [x] Projeto Next.js 16 configurado
- [x] TypeScript
- [x] Tailwind CSS
- [x] Banco de dados SQLite
- [x] Sistema de autenticação (login admin)

### ✅ Área Administrativa (100%)
- [x] Dashboard com estatísticas
- [x] CRUD completo de produtos
- [x] Gestão de pedidos (visualizar, atualizar status, rastreamento)
- [x] Área financeira (relatórios e métricas)

### ✅ Área Pública (Parcial)
- [x] Página inicial
- [x] Listagem de produtos
- [x] Header e Footer
- [ ] Página de detalhes do produto ❌
- [ ] Carrinho de compras ❌
- [ ] Checkout ❌

---

## 🔄 EM ANDAMENTO (0%)

_Nenhum item em andamento no momento_

---

## ⏳ PENDENTE (60%)

### 🔴 CRÍTICO - Para funcionar vendas (Prioridade 1)

#### 1. Página de Detalhes do Produto
**Estimativa:** 1-2 horas
- [ ] Criar página `/produtos/[slug]`
- [ ] Galeria de imagens
- [ ] Descrição completa
- [ ] Botão "Adicionar ao Carrinho"
- [ ] Preço e variações

#### 2. Carrinho de Compras
**Estimativa:** 2-3 horas
- [ ] Página `/carrinho`
- [ ] Listar itens
- [ ] Alterar quantidades
- [ ] Remover itens
- [ ] Calcular totais
- [ ] Botão "Finalizar Compra"

#### 3. Checkout
**Estimativa:** 3-4 horas
- [ ] Página `/checkout`
- [ ] Formulário de endereço
- [ ] Cálculo de frete (integração Correios)
- [ ] Seleção método de pagamento
- [ ] Resumo do pedido
- [ ] Finalização

#### 4. Pagamento PIX
**Estimativa:** 2-3 horas
- [ ] Integração Mercado Pago ou similar
- [ ] Geração QR Code
- [ ] Verificação de pagamento
- [ ] Webhook para atualizar status
- [ ] Página de confirmação

**TOTAL FASE 1:** ~8-12 horas de desenvolvimento

---

### 🟡 IMPORTANTE - Melhorias essenciais (Prioridade 2)

#### 5. Pagamento Cartão
**Estimativa:** 2-3 horas
- [ ] Integração cartão de crédito
- [ ] Formulário seguro
- [ ] Processamento

#### 6. Notificações WhatsApp
**Estimativa:** 2 horas
- [ ] Configurar API WhatsApp
- [ ] Notificar admin quando há pedido
- [ ] Enviar rastreamento ao cliente

#### 7. Notificações Email
**Estimativa:** 2 horas
- [ ] Configurar Nodemailer
- [ ] Email confirmação de pedido
- [ ] Email com código de rastreamento
- [ ] Templates de email

#### 8. Cálculo de Frete Real
**Estimativa:** 2 horas
- [ ] Integração API Correios completa
- [ ] Mostrar opções no checkout
- [ ] Validar CEP

---

### 🟢 DESEJÁVEL - Melhorias futuras (Prioridade 3)

#### 9. Área do Cliente
**Estimativa:** 3-4 horas
- [ ] Página `/minha-conta`
- [ ] Histórico de pedidos
- [ ] Detalhes do pedido
- [ ] Rastreamento

#### 10. Upload de Imagens
**Estimativa:** 2-3 horas
- [ ] Sistema de upload
- [ ] Armazenar imagens
- [ ] Editor básico

#### 11. Busca e Filtros
**Estimativa:** 2 horas
- [ ] Filtros por categoria
- [ ] Filtro por preço
- [ ] Busca avançada

---

## 📅 Timeline Sugerida

### Semana 1: Vendas Funcionando
- Dia 1-2: Página detalhes + Carrinho
- Dia 3-4: Checkout + Frete
- Dia 5: PIX básico funcionando

### Semana 2: Completar Essencial
- Dia 1-2: Pagamento cartão
- Dia 3: Notificações (WhatsApp + Email)
- Dia 4-5: Ajustes e testes

### Semana 3: Melhorias
- Área do cliente
- Upload de imagens
- Outras melhorias

---

## 🎯 Meta Atual

**Foco:** Fazer o sistema funcionar para vender produtos!

**Próximo passo recomendado:** Página de detalhes do produto

---

## 📝 Decisões Pendentes

1. **Mercado Pago vs Outro gateway:**
   - Qual você prefere?
   - Tem conta no Mercado Pago?

2. **API WhatsApp:**
   - Qual serviço vai usar?
   - Evolution API? Twilio? Outro?

3. **Email:**
   - Qual serviço? (Gmail SMTP? SendGrid? Outro?)

4. **Imagens:**
   - Onde armazenar? (Cloudinary? Local? Outro?)

---

**Quer que eu comece pela Fase 1? Qual item você quer primeiro?** 🚀




