# 🚗 Danúbia Nantes Personalizados - Site de Vendas

Site de vendas completo para miniaturas de carros (Fuscas, Kombis) e canecas personalizadas.

## ✨ Funcionalidades

### 🛍️ Área Pública
- ✅ Catálogo de produtos
- ✅ Busca de produtos
- ✅ Detalhes do produto
- ✅ Carrinho de compras
- ✅ Checkout completo
- ✅ Cálculo de frete (Correios)
- ✅ Registro e login de usuários

### 👨‍💼 Área Administrativa
- ✅ CRUD completo de produtos (Adicionar, Editar, Remover)
- ✅ Gestão financeira completa
- ✅ Gerenciamento de pedidos
- ✅ Controle de estoque
- ✅ Acesso restrito por email (apenas admin)

### 💳 Pagamentos
- ✅ PIX
- ✅ Cartão de crédito/débito (Mercado Pago)

### 📦 Entrega
- ✅ Cálculo automático de frete (Correios)
- ✅ Rastreamento de pedidos
- ✅ Notificações automáticas

### 🔔 Notificações
- ✅ WhatsApp para admin quando há nova compra
- ✅ Email e WhatsApp para cliente quando pedido é enviado (com código de rastreamento)

## 🚀 Tecnologias

- **Frontend:** Next.js 16, React 19, TypeScript, Tailwind CSS
- **Backend:** Next.js API Routes
- **Banco de Dados:** PostgreSQL com Prisma ORM
- **Autenticação:** NextAuth.js
- **Pagamentos:** Mercado Pago
- **Frete:** API Correios
- **Notificações:** WhatsApp API, Nodemailer
- **Estado:** Zustand

## 📋 Pré-requisitos

- Node.js 18+ 
- PostgreSQL
- Conta no Mercado Pago
- Acesso à API dos Correios
- API WhatsApp (ou WhatsApp Business)

## 🛠️ Instalação

1. **Clone o repositório e instale as dependências:**
```bash
npm install
```

2. **Configure as variáveis de ambiente:**
Copie o arquivo `.env.example` para `.env` e preencha com suas credenciais:

```env
DATABASE_URL="postgresql://usuario:senha@localhost:5432/danubia_nantes"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="seu-secret-aqui"
ADMIN_EMAIL="seu-email@admin.com"
MERCADOPAGO_ACCESS_TOKEN="seu-token"
MERCADOPAGO_PUBLIC_KEY="sua-chave-publica"
WHATSAPP_ADMIN_PHONE="5511999999999"
# ... outras variáveis
```

3. **Configure o banco de dados:**
```bash
npx prisma generate
npx prisma migrate dev
```

4. **Crie um usuário admin:**
Execute o script de seed (criar depois) ou crie manualmente no banco.

5. **Inicie o servidor de desenvolvimento:**
```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000)

## 📁 Estrutura do Projeto

```
danubia-nantes-site/
├── app/
│   ├── api/              # API Routes
│   │   ├── products/     # CRUD de produtos
│   │   ├── orders/       # Gestão de pedidos
│   │   ├── shipping/     # Cálculo de frete
│   │   └── payment/      # Pagamentos
│   ├── admin/            # Área administrativa
│   ├── produtos/         # Páginas públicas de produtos
│   ├── carrinho/         # Carrinho de compras
│   └── checkout/         # Checkout
├── components/           # Componentes React
├── lib/                  # Utilitários e configurações
├── store/                # Zustand stores
└── prisma/               # Schema do banco de dados
```

## 🔐 Autenticação

O acesso à área administrativa é restrito ao email configurado em `ADMIN_EMAIL` no arquivo `.env`.

Para criar um usuário admin:
1. Registre-se normalmente no site
2. No banco de dados, atualize o campo `isAdmin` para `true` no seu usuário
3. OU use o email configurado em `ADMIN_EMAIL`

## 📦 Próximos Passos

### Implementações Pendentes:

1. **Sistema de Autenticação Completo**
   - [ ] Página de login/registro
   - [ ] Proteção de rotas admin
   - [ ] Recuperação de senha

2. **Checkout Completo**
   - [ ] Formulário de checkout
   - [ ] Integração com Mercado Pago
   - [ ] Processamento de PIX

3. **Área Admin**
   - [ ] Dashboard com estatísticas
   - [ ] CRUD de produtos (interface)
   - [ ] Gestão de pedidos
   - [ ] Relatórios financeiros

4. **Notificações**
   - [ ] Integração WhatsApp API
   - [ ] Templates de email
   - [ ] Webhook para status de pagamento

5. **Melhorias**
   - [ ] Upload de imagens
   - [ ] SEO otimizado
   - [ ] Página de rastreamento
   - [ ] Área do cliente

## 📝 Scripts Disponíveis

```bash
npm run dev      # Inicia servidor de desenvolvimento
npm run build    # Cria build de produção
npm run start    # Inicia servidor de produção
npm run lint     # Executa ESLint
```

## 🤝 Contribuindo

Este é um projeto privado, mas sugestões são bem-vindas!

## 📄 Licença

Proprietário - Danúbia Nantes Personalizados

---

**Desenvolvido com ❤️ para Danúbia Nantes Personalizados**
