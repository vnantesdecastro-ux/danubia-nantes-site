# Cupons de influenciadora

O cupom liga a venda a uma influenciadora e calcula a comissão. **Por padrão ele não muda o preço.** A comissão já está embutida no valor anunciado: uma peça que custa R$ 40 pode ser vendida a R$ 45, e os R$ 5 são dela.

O pagamento cai **inteiro** na conta Mercado Pago da loja. Não há split nem repasse automático. Você transfere a comissão por conta própria e, no painel, usa **Marcar como pago**. Isso só registra o que você já pagou.

Nenhum cupom vem pronto. Você cria cada um no admin.

## Criar um cupom

1. Entre em `/admin/cupons`.
2. Clique em **Novo cupom**.
3. Preencha:
   - **Código** — o que a cliente digita ou o que vai no link. `maria` e `MARIA` são o mesmo código.
   - **Nome** e, se quiser, um contato (só você vê o contato).
   - **Comissão** — valor fixo por unidade (padrão R$ 5) ou percentual do subtotal dos produtos.
   - **Desconto para o cliente** — deixe em **Nenhum**, a menos que queira baixar o preço de verdade.
   - Ativo, início, validade e limite de usos são opcionais.
4. Salve e copie o link de indicação na página do cupom.

O link tem esta forma:

`https://danubiapersonalizados.com.br/?ref=CODIGO`

Ele pode ser usado em qualquer página do site. O código fica salvo no navegador da cliente por 30 dias. Se ela digitar outro código no carrinho ou no checkout, vale o código digitado. Se ela apagar o campo, a compra segue sem cupom.

## O que a cliente vê

No carrinho e no checkout aparece o nome da influenciadora. Sem desconto, o texto deixa claro que o preço não muda. Se você configurou desconto, ele entra no total e no valor enviado ao Mercado Pago. Frete não entra no desconto nem na comissão.

Os preços usados no pedido são os que estão cadastrados nos produtos, conferidos no servidor.

## Quando a comissão conta

A comissão fica gravada no pedido, mas o relatório só soma pedido com **pagamento aprovado**. Pendente não entra. Cancelado, recusado ou reembolsado também não.

A comissão é calculada em cima do subtotal anunciado, antes do desconto. Um desconto grande sai do seu lado, não do dela — por isso o padrão é desconto zero.

## Pagar a influenciadora

Na página do cupom, filtre o período (ou informe as datas) e veja:

- pedidos pagos
- itens vendidos
- receita (o que a cliente pagou)
- comissão a pagar
- comissão já marcada como paga

**Marcar como pago** registra a transferência daquele período e guarda o histórico (data, valor, anotação e pedidos). Não mexe no Mercado Pago.

## Depois de publicar esta atualização

Não precisa de variável de ambiente nova.

No computador, com o SQLite de desenvolvimento:

```bash
npm run db:sync
```

Se esse comando reclamar do pacote `sqlite3`, aplique o schema com:

```bash
npx prisma db push
```

Na Vercel o banco é Postgres e não dá para alcançá-lo de fora. O deploy de **produção** roda `prisma db push` sozinho e cria a tabela de cupons e as colunas novas em pedidos. Pedidos antigos ficam sem cupom. O deploy de preview não mexe no banco. Não há passo manual de `npm run db:prod`.

## Como testar

1. Crie um cupom ativo, comissão R$ 5 por unidade, desconto nenhum. Ex.: código `TESTE`.
2. Abra `/?ref=TESTE`, coloque um produto no carrinho e vá ao checkout. O cupom deve aparecer e o total deve continuar subtotal + frete.
3. Finalize um pedido. No Mercado Pago, a cobrança deve ser o total cheio, na conta da loja.
4. Antes do pagamento, o relatório do cupom fica em zero.
5. Quando o pagamento for aprovado (webhook ou a consulta de status do PIX), o pedido entra no relatório: 1 pedido, itens, receita e comissão a pagar.
6. **Marcar como pago** zera o “a pagar”, aumenta o “pago” e cria uma linha no histórico.
7. Cancele ou reembolse um pedido de teste: ele sai da conta.
8. Opcional: edite o cupom, coloque um desconto e confira se o total do checkout e o valor do Mercado Pago diminuem só nesse desconto.
