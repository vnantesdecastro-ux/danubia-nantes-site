# 🌐 Como Gerar URL Pública para o Site

## Método 1: LocalTunnel (Mais Simples)

### Passo 1: Iniciar o servidor Next.js
Em um terminal, execute:
```bash
npm run dev
```

### Passo 2: Iniciar o túnel (em outro terminal)
```bash
npm run tunnel
```

Você verá uma URL como: `https://danubia-nantes.loca.lt`

### Passo 3: Atualizar o .env
Copie a URL gerada e adicione no arquivo `.env`:
```env
NEXT_PUBLIC_SITE_URL=https://danubia-nantes.loca.lt
```

### Passo 4: Reiniciar o servidor Next.js
Pare o servidor (Ctrl+C) e inicie novamente:
```bash
npm run dev
```

## Método 2: ngrok (Mais Estável)

### Instalar ngrok:
1. Baixe em: https://ngrok.com/download
2. Extraia o arquivo
3. Adicione ao PATH ou coloque na pasta do projeto

### Usar:
```bash
ngrok http 3000
```

Copie a URL HTTPS gerada e adicione no `.env`.

## Método 3: Deploy Rápido (Vercel - Recomendado para Produção)

### Instalar Vercel CLI:
```bash
npm i -g vercel
```

### Fazer Deploy:
```bash
vercel
```

Siga as instruções. A URL será algo como: `https://seu-projeto.vercel.app`

## ⚠️ Importante

1. **Durante desenvolvimento:** Use LocalTunnel ou ngrok
2. **Para produção:** Use Vercel, Netlify ou similar
3. **A URL muda a cada vez** (LocalTunnel/ngrok free)
4. **Mantenha o túnel aberto** enquanto o servidor estiver rodando
5. **Atualize o webhook no Mercado Pago** sempre que a URL mudar

## 📋 Checklist

- [ ] Servidor Next.js rodando (porta 3000)
- [ ] Túnel iniciado e URL gerada
- [ ] URL adicionada no `.env` como `NEXT_PUBLIC_SITE_URL`
- [ ] Servidor Next.js reiniciado
- [ ] URL configurada no webhook do Mercado Pago




