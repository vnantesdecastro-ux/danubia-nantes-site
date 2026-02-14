# 📱 Como Adicionar IP Local no Google OAuth

Para que o login com Google funcione quando você acessar pelo IP local (ex: `192.168.0.67:3000`), você precisa adicionar essa origem no Google Cloud Console.

## Passo a Passo

### 1. Acesse o Google Cloud Console
- Vá para: https://console.cloud.google.com/
- Faça login com a mesma conta Google usada para criar o OAuth Client ID

### 2. Selecione o Projeto
- No topo da página, selecione o projeto onde você criou o OAuth Client ID

### 3. Vá para Credenciais
- No menu lateral, clique em **APIs e Serviços** → **Credenciais**
- Ou acesse diretamente: https://console.cloud.google.com/apis/credentials

### 4. Edite o OAuth Client ID
- Encontre o OAuth Client ID que você está usando (o mesmo do `GOOGLE_CLIENT_ID` no `.env`)
- Clique no **lápis** (editar) ao lado do ID

### 5. Adicione as Origens
Na seção **Origens JavaScript autorizadas**, adicione:

```
http://localhost:3000
http://127.0.0.1:3000
http://192.168.0.67:3000
```

**Importante:** 
- Substitua `192.168.0.67` pelo seu IP local atual (pode mudar se você trocar de rede WiFi)
- Adicione uma origem por linha
- Não adicione barra `/` no final

### 6. Adicione os URIs de Redirecionamento (se necessário)
Na seção **URIs de redirecionamento autorizados**, certifique-se de ter:

```
http://localhost:3000
http://192.168.0.67:3000
```

### 7. Salve
- Clique em **SALVAR** no final da página
- Aguarde alguns segundos para as mudanças serem aplicadas

### 8. Teste
- Acesse pelo IP local no celular: `http://192.168.0.67:3000`
- Tente fazer login com Google
- Deve funcionar agora! ✅

## Dica: Descobrir seu IP Local

Se você não souber qual é seu IP local atual, execute no terminal:

**Windows:**
```cmd
ipconfig | findstr /i "IPv4"
```

**Mac/Linux:**
```bash
ifconfig | grep "inet "
```

Procure pelo IP que começa com `192.168.x.x` ou `10.x.x.x` - esse é seu IP local na rede WiFi.

## Nota Importante

⚠️ **O IP local pode mudar** se você:
- Conectar em outra rede WiFi
- Reiniciar o roteador
- O roteador atribuir um novo IP

Se isso acontecer, você precisará adicionar o novo IP no Google Cloud Console novamente.

## Solução Permanente

Para evitar isso, quando você tiver um domínio próprio:
1. Configure o domínio no Google Cloud Console
2. Use sempre o domínio ao invés do IP local
3. O domínio não muda! 🎉

