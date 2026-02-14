# 🔐 Como Configurar Login com Google

## Passo 1: Criar Credenciais no Google Cloud

1. Acesse: https://console.cloud.google.com/
2. Crie um novo projeto ou selecione um existente
3. Vá em **APIs e Serviços** → **Credenciais**
4. Clique em **+ Criar Credenciais** → **ID do cliente OAuth**
5. Configure:
   - **Tipo de aplicativo**: Aplicativo da Web
   - **Nome**: Danubia Nantes Site
   - **Origens JavaScript autorizadas**: 
     - `http://localhost:3000` (para desenvolvimento local)
     - `http://127.0.0.1:3000` (alternativa localhost)
     - `http://192.168.0.67:3000` (para acesso pelo IP local no celular - **IMPORTANTE**)
     - `https://seu-dominio.com` (para produção)
   - **URIs de redirecionamento autorizados**: 
     - `http://localhost:3000` (para desenvolvimento)
     - `http://192.168.0.67:3000` (para acesso pelo IP local)
     - `https://seu-dominio.com` (para produção)
   
   **💡 Dica:** Para descobrir seu IP local, execute no terminal:
   - Windows: `ipconfig | findstr /i "IPv4"`
   - Mac/Linux: `ifconfig | grep "inet "`
   
   Procure pelo IP que começa com `192.168.x.x` ou `10.x.x.x`

6. Clique em **Criar**
7. **Copie o ID do Cliente** (algo como: `123456789-abc.apps.googleusercontent.com`)

## Passo 2: Configurar no .env

Adicione no arquivo `.env`:

```env
NEXT_PUBLIC_GOOGLE_CLIENT_ID="seu-id-do-cliente-aqui"
```

## Passo 3: Testar

1. Reinicie o servidor (`npm run dev`)
2. Acesse a página de login ou cadastro
3. Clique em "Entrar com Google" ou "Continuar com Google"
4. Selecione sua conta Google
5. Pronto! Login automático realizado

## Como Funciona

- ✅ Cliente clica em "Entrar com Google"
- ✅ Seleciona conta Google
- ✅ Sistema verifica se email já existe
- ✅ Se não existe, cria conta automaticamente
- ✅ Se existe, faz login automaticamente
- ✅ Tudo integrado e automático!

## Importante

- O email do Google será usado como identificador
- Se o email já estiver cadastrado, faz login direto
- Se não estiver, cria conta automaticamente
- Funciona com "Senhas Salvas" do Google automaticamente

