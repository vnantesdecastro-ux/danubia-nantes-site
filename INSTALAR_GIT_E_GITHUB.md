# 📦 Passo 1: Instalar Git e Configurar GitHub

## 🔧 Parte 1: Instalar Git

### Opção 1: Instalar Git para Windows (Recomendado)

1. **Baixe o Git:**
   - Acesse: https://git-scm.com/download/win
   - Clique em **Download for Windows**
   - O download vai começar automaticamente

2. **Instalar:**
   - Execute o arquivo baixado (`Git-2.x.x-64-bit.exe`)
   - Clique em **Next** em todas as telas (deixe as opções padrão)
   - Quando aparecer "Choosing the default editor", escolha:
     - **Visual Studio Code** (se tiver instalado)
     - Ou **Notepad++** (se tiver)
     - Ou deixe **Nano** (padrão)
   - Continue clicando **Next**
   - Na tela "Adjusting your PATH environment", escolha:
     - **Git from the command line and also from 3rd-party software** ✅
   - Continue e finalize a instalação

3. **Verificar instalação:**
   - Abra um **novo** terminal/PowerShell
   - Execute: `git --version`
   - Deve aparecer algo como: `git version 2.x.x`

---

## 🌐 Parte 2: Criar Conta no GitHub

1. **Acesse:** https://github.com
2. Clique em **Sign up** (criar conta)
3. Preencha:
   - **Username:** escolha um nome (ex: `victornantes`)
   - **Email:** seu email
   - **Password:** crie uma senha forte
4. Verifique seu email
5. Faça login

---

## 📁 Parte 3: Criar Repositório no GitHub

1. **No GitHub, clique no ícone +** (canto superior direito)
2. Clique em **New repository**
3. Preencha:
   - **Repository name:** `danubia-nantes-site`
   - **Description:** (opcional) "Site de vendas Danúbia Nantes Personalizados"
   - **Visibility:** 
     - ✅ **Private** (recomendado - só você vê)
     - Ou **Public** (qualquer um pode ver)
   - **NÃO marque** "Add a README file" (já temos arquivos)
   - **NÃO marque** "Add .gitignore" (já temos)
   - **NÃO marque** "Choose a license"
4. Clique em **Create repository**

---

## 🔗 Parte 4: Conectar Projeto Local ao GitHub

Depois que o Git estiver instalado, execute estes comandos no terminal:

### Passo 1: Abrir Terminal na Pasta do Projeto

1. Abra o PowerShell ou CMD
2. Navegue até a pasta:
   ```powershell
   cd C:\Users\victo\Desktop\danubia-nantes-site
   ```

### Passo 2: Inicializar Git (se ainda não tiver)

```powershell
git init
```

### Passo 3: Configurar Git (primeira vez)

```powershell
git config --global user.name "Seu Nome"
git config --global user.email "seu-email@gmail.com"
```

**Substitua pelos seus dados!**

### Passo 4: Adicionar Arquivos

```powershell
git add .
```

### Passo 5: Fazer Primeiro Commit

```powershell
git commit -m "Initial commit - Site Danúbia Nantes"
```

### Passo 6: Conectar ao GitHub

```powershell
git remote add origin https://github.com/SEU_USUARIO/danubia-nantes-site.git
```

**⚠️ IMPORTANTE:** Substitua `SEU_USUARIO` pelo seu username do GitHub!

Exemplo: Se seu username é `victornantes`, seria:
```powershell
git remote add origin https://github.com/victornantes/danubia-nantes-site.git
```

### Passo 7: Enviar para GitHub

```powershell
git branch -M main
git push -u origin main
```

**Na primeira vez, vai pedir login:**
- Username: seu username do GitHub
- Password: **NÃO use sua senha normal!**
- Use um **Personal Access Token** (veja abaixo)

---

## 🔑 Parte 5: Criar Personal Access Token (Senha do GitHub)

O GitHub não aceita mais senha normal, precisa de um token:

1. **No GitHub, clique na sua foto** (canto superior direito)
2. Clique em **Settings**
3. No menu lateral, clique em **Developer settings**
4. Clique em **Personal access tokens** → **Tokens (classic)**
5. Clique em **Generate new token** → **Generate new token (classic)**
6. Preencha:
   - **Note:** `Vercel Deploy` (ou qualquer nome)
   - **Expiration:** `90 days` (ou o que preferir)
   - **Scopes:** Marque **repo** (isso dá acesso completo aos repositórios)
7. Clique em **Generate token**
8. **COPIE O TOKEN** (você só vê uma vez!)
   - Algo como: `ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`

**Quando pedir senha no terminal, cole este token!**

---

## ✅ Verificar se Funcionou

1. Acesse seu repositório no GitHub: `https://github.com/SEU_USUARIO/danubia-nantes-site`
2. Você deve ver todos os arquivos do projeto lá! ✅

---

## 🆘 Problemas Comuns

### "git não é reconhecido"
- Reinicie o terminal após instalar Git
- Ou feche e abra um novo terminal

### "fatal: not a git repository"
- Certifique-se de estar na pasta correta: `C:\Users\victo\Desktop\danubia-nantes-site`

### "remote origin already exists"
- Execute: `git remote remove origin`
- Depois execute novamente: `git remote add origin ...`

### Erro de autenticação
- Use o Personal Access Token, não a senha normal
- Certifique-se de copiar o token completo

---

## 🎯 Próximo Passo

Depois que tudo estiver no GitHub, vamos para:
**Passo 2: Fazer Deploy no Vercel** 🚀

---

## 💡 Dica

Se tiver dúvidas em algum passo, me avise! Posso ajudar com qualquer parte. 😊

