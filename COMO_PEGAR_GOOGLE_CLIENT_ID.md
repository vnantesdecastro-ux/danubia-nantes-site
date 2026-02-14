# 🔑 Como Pegar o Google Client ID - Passo a Passo

## 📋 Passo 1: Acessar o Google Cloud Console

1. Acesse: **https://console.cloud.google.com/**
2. Faça login com sua conta Google (pode ser qualquer conta Google)

## 📋 Passo 2: Criar ou Selecionar um Projeto

1. No topo da página, clique no menu de projetos (ao lado do logo do Google Cloud)
2. Clique em **"Novo Projeto"**
3. Digite o nome: **"Danubia Nantes Site"**
4. Clique em **"Criar"**
5. Aguarde alguns segundos e selecione o projeto criado

## 📋 Passo 3: Ativar a API do Google

1. No menu lateral esquerdo, clique em **"APIs e Serviços"** → **"Biblioteca"**
2. Procure por **"Google+ API"** ou **"Google Identity Services"**
3. Clique em **"Ativar"** (se não estiver ativada)

## 📋 Passo 4: Criar as Credenciais OAuth

1. No menu lateral, clique em **"APIs e Serviços"** → **"Credenciais"**
2. Clique no botão **"+ Criar Credenciais"** (no topo)
3. Selecione **"ID do cliente OAuth"**

## 📋 Passo 5: Configurar o ID do Cliente

1. Se aparecer uma tela de "Tela de consentimento OAuth", clique em **"Configurar tela de consentimento"**
   - Escolha **"Externo"** (para testes)
   - Clique em **"Criar"**
   - Preencha:
     - **Nome do app**: Danubia Nantes Personalizados
     - **Email de suporte do usuário**: seu email
     - **Email de contato do desenvolvedor**: seu email
   - Clique em **"Salvar e continuar"** nas próximas telas até finalizar

2. Volte para **"Credenciais"** → **"+ Criar Credenciais"** → **"ID do cliente OAuth"**

3. Configure:
   - **Tipo de aplicativo**: Selecione **"Aplicativo da Web"**
   - **Nome**: Danubia Nantes Site
   - **URIs de redirecionamento autorizados**: Clique em **"+ Adicionar URI"** e adicione:
     ```
     http://localhost:3000
     ```
     (Para produção, adicione também: `https://seu-dominio.com`)

4. Clique em **"Criar"**

## 📋 Passo 6: Copiar o Client ID

1. Uma janela vai aparecer com suas credenciais
2. **Copie o "ID do cliente"** (algo como: `123456789-abcdefg.apps.googleusercontent.com`)
3. Cole no arquivo `.env`:

```env
NEXT_PUBLIC_GOOGLE_CLIENT_ID="cole-o-id-aqui"
```

## ✅ Pronto!

Agora é só:
1. Salvar o arquivo `.env`
2. Reiniciar o servidor (`npm run dev`)
3. Testar o botão "Entrar com Google"

---

## 🆘 Problemas Comuns

### "Não consigo criar credenciais"
- Certifique-se de que criou um projeto primeiro
- Verifique se está logado na conta Google correta

### "Não aparece a opção OAuth"
- Ative a API do Google Identity Services primeiro
- Vá em "APIs e Serviços" → "Biblioteca" → Procure "Google Identity Services" → "Ativar"

### "O botão não funciona"
- Verifique se o Client ID está correto no `.env`
- Verifique se reiniciou o servidor após adicionar no `.env`
- Verifique o console do navegador (F12) para ver erros

---

## 📝 Exemplo de Client ID

Um Client ID tem este formato:
```
123456789012-abcdefghijklmnopqrstuvwxyz123456.apps.googleusercontent.com
```

Copie TUDO, incluindo a parte `.apps.googleusercontent.com`

