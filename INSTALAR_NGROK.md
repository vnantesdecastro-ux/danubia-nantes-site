# 📥 Como Instalar/Configurar o ngrok no Windows

## Problema: ngrok não é reconhecido

Isso significa que o ngrok não está no PATH do Windows. Vamos resolver isso!

## Solução 1: Baixar e Usar ngrok Localmente (Mais Simples)

### Passo 1: Baixar ngrok
1. Acesse: https://ngrok.com/download
2. Baixe a versão para Windows
3. Extraia o arquivo `ngrok.exe`

### Passo 2: Colocar ngrok na pasta do projeto

**Opção A - Copiar para a pasta do projeto:**
1. Copie o arquivo `ngrok.exe` 
2. Cole na pasta: `C:\Users\victo\Desktop\danubia-nantes-site\`

**Opção B - Usar de qualquer lugar:**
1. Crie uma pasta: `C:\ngrok\`
2. Cole o `ngrok.exe` lá
3. Use o caminho completo: `C:\ngrok\ngrok.exe http 3000`

### Passo 3: Usar o ngrok

Se colocou na pasta do projeto:
```powershell
cd "C:\Users\victo\Desktop\danubia-nantes-site"
.\ngrok.exe http 3000
```

Se colocou em C:\ngrok\:
```powershell
C:\ngrok\ngrok.exe http 3000
```

## Solução 2: Adicionar ngrok ao PATH (Permanente)

### Passo 1: Encontrar onde está o ngrok.exe
Coloque o ngrok em uma pasta fixa, por exemplo: `C:\ngrok\`

### Passo 2: Adicionar ao PATH

1. Pressione `Win + R`
2. Digite: `sysdm.cpl` e pressione Enter
3. Vá na aba "Avançado"
4. Clique em "Variáveis de Ambiente"
5. Em "Variáveis do sistema", encontre "Path"
6. Clique em "Editar"
7. Clique em "Novo"
8. Adicione: `C:\ngrok` (ou o caminho onde está o ngrok.exe)
9. Clique em "OK" em todas as janelas

### Passo 3: Reiniciar o terminal

Feche e abra um novo terminal PowerShell. Agora você pode usar:
```powershell
ngrok http 3000
```

## Solução 3: Usar LocalTunnel (Alternativa - Já Instalado)

Se você não quiser configurar o ngrok, pode usar o LocalTunnel que já está instalado:

```powershell
npm run tunnel
```

Mas o ngrok é geralmente mais estável e confiável.

## 🚀 Depois de Configurar

Depois que conseguir executar o ngrok:

1. Execute: `ngrok http 3000` (ou `.\ngrok.exe http 3000` se estiver na pasta)
2. Copie a URL HTTPS que aparece
3. Adicione no `.env`: `NEXT_PUBLIC_SITE_URL=https://sua-url.ngrok-free.app`
4. Reinicie o servidor Next.js
