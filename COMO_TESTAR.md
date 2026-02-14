# 🧪 Como Testar o Site

## 1. ✅ Verificar se o servidor está rodando

1. **Abra o navegador** e acesse:
   ```
   http://localhost:3000
   ```

2. **Você deve ver:**
   - ✅ Página inicial com o nome "Danúbia Nantes Personalizados"
   - ✅ Header com logo e menu
   - ✅ Botões "Ver Produtos" e "Conheça Mais"
   - ✅ Footer

## 2. 📋 Testar as Páginas

### Página Inicial (`/`)
- Acesse: http://localhost:3000
- Deve mostrar:
  - Hero section com título
  - Seção de features (Produtos Únicos, Qualidade Garantida, Entrega Rápida)
  - Seção de categorias de produtos

### Página de Produtos (`/produtos`)
- Acesse: http://localhost:3000/produtos
- Deve mostrar:
  - Lista de produtos (pode estar vazia se não tiver produtos)
  - Campo de busca

## 3. 🔌 Testar as APIs

### Testar API de Produtos (GET)

**Opção 1: No navegador**
```
http://localhost:3000/api/products
```

**Opção 2: No PowerShell/Terminal**
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/products" -Method Get
```

**Resultado esperado:** Deve retornar um array (pode estar vazio `[]` se não houver produtos)

### Criar um Produto (POST)

No PowerShell:
```powershell
$body = @{
    name = "Miniatura Fusca Teste"
    slug = "miniatura-fusca-teste"
    description = "Teste de produto"
    price = 89.90
    quantity = 10
    images = "[]"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3000/api/products" -Method Post -Body $body -ContentType "application/json"
```

## 4. 🗄️ Visualizar o Banco de Dados

### Usar Prisma Studio (Interface Visual)

1. **Abra um novo terminal** (mantenha o `npm run dev` rodando)
2. **Execute:**
   ```bash
   npm run db:studio
   ```
3. **Acesse:** http://localhost:5555
4. **Você verá:**
   - Todas as tabelas do banco
   - Pode adicionar/editar/excluir dados
   - Excelente para testar!

## 5. ✅ Checklist de Testes

### Funcionalidades Básicas:
- [ ] Site carrega sem erros
- [ ] Header aparece com logo
- [ ] Footer aparece
- [ ] Navegação funciona (links no menu)
- [ ] Página de produtos carrega
- [ ] API `/api/products` retorna dados
- [ ] Prisma Studio abre (porta 5555)

### Testar Carrinho:
- [ ] Adicionar produto ao carrinho (quando implementado)
- [ ] Ver contador no header
- [ ] Carrinho persiste ao recarregar

### Testar APIs:
- [ ] GET `/api/products` funciona
- [ ] POST `/api/products` cria produto
- [ ] GET `/api/products/[slug]` funciona

## 6. 🐛 Verificar Erros

### Se algo não funcionar:

1. **Verifique o terminal** onde rodou `npm run dev`
   - Deve mostrar erros em vermelho se houver

2. **Verifique o console do navegador:**
   - Pressione F12
   - Aba "Console"
   - Procure por erros em vermelho

3. **Verifique se o banco existe:**
   ```powershell
   Test-Path "prisma\dev.db"
   ```
   Deve retornar `True`

## 7. 📝 Testes Recomendados Agora

1. ✅ Acesse http://localhost:3000
2. ✅ Clique em "Ver Produtos"
3. ✅ Acesse http://localhost:3000/api/products no navegador
4. ✅ Abra Prisma Studio e adicione um produto manualmente
5. ✅ Recarregue a página de produtos para ver o novo produto

---

**Dica:** Mantenha o `npm run dev` rodando enquanto testa. Qualquer mudança no código será recarregada automaticamente!




