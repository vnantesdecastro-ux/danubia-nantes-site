# Como Fazer Atualizações no Site em Produção

Agora que o site está no ar, aqui está o fluxo completo para fazer atualizações:

---

## 📋 Fluxo de Atualização

### 1. Fazer Mudanças no Código Localmente

1. Abra o projeto no seu editor (VS Code, etc.)
2. Faça as alterações necessárias nos arquivos
3. Teste localmente (se possível):
   ```bash
   npm run dev
   ```
   Acesse: `http://localhost:3000`

---

### 2. Salvar as Mudanças no Git

#### Opção A: Usando Git Bash (Recomendado)

1. Abra o **Git Bash** na pasta do projeto:
   ```bash
   cd "C:\Users\victo\Desktop\danubia-nantes-site"
   ```

2. Verifique quais arquivos foram alterados:
   ```bash
   git status
   ```

3. Adicione os arquivos modificados:
   ```bash
   git add .
   ```
   (Isso adiciona TODOS os arquivos modificados)

   Ou adicione arquivos específicos:
   ```bash
   git add app/page.tsx
   git add components/Header.tsx
   ```

4. Faça o commit (salvar as mudanças):
   ```bash
   git commit -m "Descrição do que foi alterado"
   ```
   
   Exemplos de mensagens:
   - `git commit -m "Adicionar novo produto"`
   - `git commit -m "Corrigir bug no carrinho"`
   - `git commit -m "Atualizar preços dos produtos"`

5. Envie para o GitHub:
   ```bash
   git push
   ```

#### Opção B: Usando VS Code (Mais Fácil)

1. No VS Code, vá na aba **Source Control** (ícone de ramificação no menu lateral)
2. Você verá os arquivos modificados
3. Clique no **+** ao lado de cada arquivo (ou "Stage All Changes")
4. Digite uma mensagem no campo **Message** (ex: "Adicionar novo produto")
5. Clique no ícone **✓** (Commit)
6. Clique no ícone **↑** (Push) para enviar para o GitHub

---

### 3. Deploy Automático no Vercel

**O Vercel faz deploy AUTOMATICAMENTE quando você faz push no GitHub!**

1. Após fazer `git push`, o Vercel detecta automaticamente
2. Ele inicia um novo build
3. Você pode acompanhar o progresso:
   - Acesse: https://vercel.com/dashboard
   - Vá em **Deployments**
   - Você verá um novo deploy em andamento
4. Quando terminar (geralmente 2-5 minutos), as mudanças estarão no ar!

---

## 🔄 Fluxo Completo Resumido

```
1. Editar código localmente
   ↓
2. git add .
   ↓
3. git commit -m "mensagem"
   ↓
4. git push
   ↓
5. Vercel detecta automaticamente
   ↓
6. Vercel faz build e deploy
   ↓
7. Site atualizado! 🎉
```

---

## ⚠️ Importante

### Variáveis de Ambiente
- Se você adicionar novas variáveis de ambiente (ex: novas chaves de API), você precisa:
  1. Adicionar no arquivo `.env` local (para desenvolvimento)
  2. Adicionar no Vercel: **Settings** → **Environment Variables**
  3. Fazer um **Redeploy** no Vercel para aplicar

### Banco de Dados
- O banco de dados SQLite está no Vercel
- Mudanças no schema do Prisma precisam de:
  1. Atualizar `prisma/schema.prisma`
  2. Fazer `git push` (o Vercel roda `prisma generate` automaticamente)
  3. Se precisar migrar dados, você pode precisar acessar o banco diretamente

### Arquivos Estáticos (Imagens)
- Imagens enviadas pelos usuários ficam em `public/uploads/`
- Esses arquivos são mantidos entre deploys no Vercel
- Mas cuidado: se você fizer um redeploy completo, pode perder arquivos não commitados

---

## 🚀 Comandos Rápidos

### Ver o que foi alterado:
```bash
git status
```

### Adicionar tudo e fazer commit:
```bash
git add .
git commit -m "Sua mensagem aqui"
git push
```

### Ver histórico de commits:
```bash
git log
```

### Desfazer mudanças não commitadas:
```bash
git checkout .
```
⚠️ **Cuidado**: Isso apaga todas as mudanças não salvas!

---

## 📝 Exemplo Prático

Vamos supor que você quer adicionar um novo produto:

1. **Editar o código:**
   - Adicionar produto no banco de dados (via admin)
   - Ou criar uma nova página

2. **Salvar no Git:**
   ```bash
   cd "C:\Users\victo\Desktop\danubia-nantes-site"
   git add .
   git commit -m "Adicionar novo produto: Caneca Personalizada Premium"
   git push
   ```

3. **Aguardar deploy:**
   - Vercel faz deploy automaticamente
   - Em 2-5 minutos, o produto estará no ar!

4. **Verificar:**
   - Acesse: `https://danubiapersonalizados.com.br`
   - Confira se as mudanças apareceram

---

## 🆘 Problemas Comuns

### "Erro ao fazer push"
- Verifique sua conexão com a internet
- Certifique-se de estar logado no Git:
  ```bash
  git config --global user.name "Seu Nome"
  git config --global user.email "seu@email.com"
  ```

### "Deploy falhou no Vercel"
- Verifique os logs no Vercel: **Deployments** → Clique no deploy → **Build Logs**
- Corrija o erro no código
- Faça `git push` novamente

### "Mudanças não aparecem no site"
- Aguarde alguns minutos (pode levar até 5 minutos)
- Limpe o cache do navegador (Ctrl + Shift + R)
- Verifique se o deploy foi concluído no Vercel

---

## 💡 Dica

**Sempre teste localmente antes de fazer push!**

```bash
npm run dev
```

Isso evita que erros sejam enviados para produção.

---

## 📞 Precisa de Ajuda?

Se tiver dúvidas sobre:
- Como fazer uma mudança específica
- Erros durante o deploy
- Como reverter uma mudança

Me avise que eu te ajudo! 🚀

