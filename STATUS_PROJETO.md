# Status do projeto

O e-commerce está funcional para uso local: catálogo, checkout, pagamentos, admin e área do cliente.

Pontos estruturais já tratados no código:

- Páginas `/sobre`, `/contato` e políticas no rodapé
- Auth unificada em Prisma + JWT (Google valida o token no servidor)
- APIs de produto, upload e admin exigem admin
- Status de pagamento aprovado grava `CONFIRMED` (valores antigos `PAID` continuam válidos)
- Upload com Vercel Blob em produção
- Header com Entrar / Minha Conta / Painel

Para Vercel: Postgres (Neon) + Blob. O build recusa SQLite em arquivo e sincroniza o schema automaticamente.
