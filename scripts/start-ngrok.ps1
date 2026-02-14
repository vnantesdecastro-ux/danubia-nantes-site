# Script PowerShell para iniciar ngrok
# Certifique-se de que o ngrok está instalado e configurado

Write-Host "Iniciando ngrok na porta 3000..." -ForegroundColor Green
Write-Host ""

# Ajuste o caminho do ngrok se necessário
$ngrokPath = "ngrok"

# Verificar se ngrok está disponível
try {
    $null = Get-Command $ngrokPath -ErrorAction Stop
    Write-Host "ngrok encontrado!" -ForegroundColor Green
} catch {
    Write-Host "ERRO: ngrok não encontrado!" -ForegroundColor Red
    Write-Host "Por favor, instale o ngrok primeiro." -ForegroundColor Yellow
    Write-Host "Acesse: https://ngrok.com/download" -ForegroundColor Yellow
    exit 1
}

# Iniciar ngrok
Write-Host "Iniciando túnel ngrok..." -ForegroundColor Cyan
Write-Host "Pressione Ctrl+C para parar" -ForegroundColor Yellow
Write-Host ""

& $ngrokPath http 3000

