# Danúbia Nantes Personalizados

Loja online de miniaturas de carros e canecas personalizadas.

## Stack

- Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4
- Prisma: SQLite no computador, Postgres (Neon) na Vercel
- JWT (`jose`) para login de cliente e admin
- Mercado Pago, Correios, Nodemailer, Zustand

## Como rodar

```bash
npm install
cp .env.example .env
npx prisma generate
npm run db:sync
npm run dev
```

Crie o primeiro admin com `npx tsx scripts/create-admin.ts <senha>`, depois acesse `/login` → “Sou administrador”.

## O que o site cobre

- Catálogo, carrinho, checkout, PIX/cartão (Mercado Pago)
- Área do cliente, recuperação de senha, login Google
- Painel admin: produtos, pedidos, financeiro, cupons de influenciadora, rastreio
- Cupom de influenciadora: ver [COMO_USAR_CUPONS.md](COMO_USAR_CUPONS.md)
- Páginas Sobre, Contato, termos e 404
- Upload de imagens: pasta `public/uploads` no computador; **Vercel Blob** em produção (`BLOB_READ_WRITE_TOKEN`)

## Atualizar o site no ar (Vercel)

O domínio **https://danubiapersonalizados.com.br** é a Vercel. SQLite em arquivo **não guarda** pedidos nem contas de forma permanente lá. O build já troca o Prisma para Postgres quando `DATABASE_URL` começa com `postgres`.

### 1. Banco Postgres (uma vez)

No painel da Vercel: projeto → **Storage** → **Create Database** → **Neon** / Postgres.

A variável `DATABASE_URL` passa a ser a URL `postgresql://...` (não use mais `file:./prisma/dev.db` em Production).

No primeiro deploy o script `prod-db-sync` cria as tabelas. Depois recadastre os produtos no admin (o catálogo antigo do SQLite da Vercel não migra sozinho).

### 2. Variáveis de ambiente

Em **Settings → Environment Variables**, Production:

- `DATABASE_URL` — URL do Neon/Postgres
- `NEXTAUTH_SECRET` e/ou `JWT_SECRET` — texto longo e aleatório
- `NEXTAUTH_URL` e `NEXT_PUBLIC_SITE_URL` — `https://danubiapersonalizados.com.br`
- `ADMIN_EMAIL`
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_ID` — o mesmo Client ID
- `MERCADOPAGO_ACCESS_TOKEN`
- e-mail (`EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS`)
- `BLOB_READ_WRITE_TOKEN` — Vercel → Storage → Blob

### 3. Google Cloud

No Client ID OAuth, em **Origens JavaScript autorizadas**:

- `http://localhost:3000`
- `https://danubiapersonalizados.com.br`
- `https://www.danubiapersonalizados.com.br` (se usar www)

Não precisa de Client Secret para o botão “Entrar com Google”.

### 4. Subir o código

Se o projeto na Vercel está ligado ao GitHub:

1. Envie este código para a mesma branch que a Vercel usa (em geral `main`)
2. Espere o deploy em **Vercel → Deployments** ficar Ready
3. Teste `https://danubiapersonalizados.com.br/login`

Pela pasta local, depois de instalar o [Git](https://git-scm.com/download/win) e o [Vercel CLI](https://vercel.com/docs/cli):

```bash
npx vercel login
npx vercel --prod
```

`npx vercel --prod` pergunta o time/projeto na primeira vez; escolha o projeto que já aponta para danubiapersonalizados.com.br.

## Variáveis

Veja `.env.example`. Em produção, `NEXTAUTH_SECRET` (ou `JWT_SECRET`) é obrigatório.

Não versione arquivos `CREDENCIAIS*.txt`.
