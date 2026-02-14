# 🛑 Como Parar o Servidor

## Se o servidor estiver rodando em background:

### Opção 1: Encontrar e parar pelo PowerShell

```powershell
# Ver processos Node.js
Get-Process -Name node

# Ver qual processo está na porta 3000
netstat -ano | findstr :3000

# Parar o processo (substitua 14376 pelo ID que aparecer)
Stop-Process -Id 14376 -Force
```

### Opção 2: Parar todos os processos Node.js

```powershell
Get-Process -Name node | Stop-Process -Force
```

⚠️ **Cuidado:** Isso vai parar TODOS os processos Node.js rodando!

### Opção 3: Parar só o que está na porta 3000

```powershell
# Encontrar o ID do processo
$port = 3000
$process = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
if ($process) {
    Stop-Process -Id $process.OwningProcess -Force
    Write-Host "✅ Servidor parado!" -ForegroundColor Green
} else {
    Write-Host "⚠️ Nenhum servidor encontrado na porta 3000" -ForegroundColor Yellow
}
```

## Depois de parar, inicie novamente:

```bash
cd C:\Users\victo\Desktop\danubia-nantes-site
npm run dev
```

---

**Dica:** Se você iniciou o servidor pelo Cursor/VS Code, pode estar rodando em background. Use os comandos acima para encontrar e parar! 🚀




