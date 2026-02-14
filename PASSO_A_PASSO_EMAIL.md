# 📧 Passo a Passo: Configurar Email Gmail

## 🎯 Objetivo
Configurar o email para que os clientes recebam emails de recuperação de senha automaticamente.

---

## 📋 PASSO 1: Verificar se tem Verificação em 2 Etapas

1. Abra o navegador
2. Acesse: **https://myaccount.google.com/security**
3. Faça login com sua conta Google (`vnantesdecastro@gmail.com`)
4. Procure a seção **"Como fazer login no Google"**
5. Veja se **"Verificação em duas etapas"** está:
   - ✅ **Ativada** → Pule para o PASSO 2
   - ❌ **Desativada** → Continue abaixo

### Se estiver DESATIVADA:

1. Clique em **"Verificação em duas etapas"**
2. Clique em **"Começar"**
3. Escolha seu método preferido:
   - **Telefone** (mais fácil - recebe código por SMS)
   - **App Authenticator** (mais seguro)
4. Siga as instruções na tela
5. ✅ Quando aparecer "Verificação em duas etapas ativada", continue

---

## 📋 PASSO 2: Criar Senha de App

1. Acesse: **https://myaccount.google.com/apppasswords**
   - Ou vá em: **Conta Google** → **Segurança** → **Senhas de app**

2. Se aparecer uma tela pedindo para confirmar sua identidade:
   - Digite sua senha do Google
   - Ou confirme no celular (se tiver verificação em 2 etapas)

3. Se NÃO aparecer a opção "Senhas de app":
   - ⚠️ A verificação em 2 etapas precisa estar ativada
   - Aguarde 5-10 minutos após ativar
   - Tente novamente

4. Na tela de "Senhas de app":
   - Em **"Selecione o app"**, escolha: **"Outro (nome personalizado)"**
   - Digite: **"Danubia Nantes Site"**
   - Clique em **"Gerar"**

5. **IMPORTANTE:** Uma senha de 16 caracteres vai aparecer
   - Exemplo: `abcd efgh ijkl mnop`
   - **COPIE AGORA!** (você só verá uma vez)
   - Pode copiar com ou sem espaços (vamos remover depois)

6. Clique em **"Concluído"**

---

## 📋 PASSO 3: Adicionar no Arquivo .env

1. Abra o arquivo `.env` na pasta do projeto
   - Caminho: `C:\Users\victo\Desktop\danubia-nantes-site\.env`

2. Procure a linha:
   ```env
   EMAIL_PASS=""
   ```

3. Cole a senha de app que você copiou:
   ```env
   EMAIL_PASS="abcdefghijklmnop"
   ```
   - ⚠️ **Remova os espaços** se tiver copiado com espaços
   - ⚠️ **Mantenha as aspas** (`"`)

4. Salve o arquivo (Ctrl+S)

---

## 📋 PASSO 4: Reiniciar o Servidor

1. No terminal onde o servidor está rodando:
   - Pressione **Ctrl+C** para parar

2. Inicie novamente:
   ```bash
   npm run dev
   ```

3. Aguarde aparecer: `✓ Ready on http://localhost:3000`

---

## 📋 PASSO 5: Testar

1. Abra o navegador
2. Acesse: **http://localhost:3000/esqueci-senha**
3. Digite um email que está cadastrado (ex: `vnantesdecastro@gmail.com`)
4. Clique em **"Enviar Link de Recuperação"**
5. Verifique o email:
   - ✅ Caixa de entrada
   - ✅ Pasta de spam/lixo eletrônico
   - ✅ Aguarde 1-2 minutos (pode demorar um pouco)

---

## ✅ Se Funcionou

Você vai receber um email com:
- Assunto: "🔐 Recuperação de Senha - Danúbia Nantes Personalizados"
- Um botão "Redefinir Senha"
- Um link para copiar

---

## 🆘 Se Não Funcionou

### Erro: "Não consigo criar Senha de App"
- ✅ Verifique se a verificação em 2 etapas está ativada
- ✅ Aguarde 10 minutos após ativar
- ✅ Tente acessar: https://myaccount.google.com/apppasswords diretamente

### Erro: "Email não chega"
- ✅ Verifique a pasta de spam
- ✅ Verifique o console do servidor (pode ter erros)
- ✅ Verifique se a senha de app está correta (sem espaços)
- ✅ Certifique-se de que reiniciou o servidor

### Erro no Console: "Invalid login"
- ✅ Verifique se copiou a senha de app corretamente
- ✅ Verifique se não há espaços na senha
- ✅ Verifique se o `EMAIL_USER` está correto

---

## 📝 Checklist Final

- [ ] Verificação em 2 etapas ativada
- [ ] Senha de app criada
- [ ] Senha de app adicionada no `.env`
- [ ] Servidor reiniciado
- [ ] Teste realizado e email recebido

---

## 🎉 Pronto!

Agora todos os clientes vão receber emails de recuperação de senha automaticamente!

