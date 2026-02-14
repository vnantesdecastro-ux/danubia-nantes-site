# Script para abrir o terminal na pasta do projeto
# Execute este arquivo para abrir o PowerShell já na pasta correta

Set-Location "C:\Users\victo\Desktop\danubia-nantes-site"
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Você está na pasta do projeto!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Comandos úteis:" -ForegroundColor Yellow
Write-Host "  npm run dev      - Iniciar servidor" -ForegroundColor White
Write-Host "  npm run ngrok    - Iniciar ngrok" -ForegroundColor White
Write-Host "  .\ngrok.exe http 3000 - ngrok direto" -ForegroundColor White
Write-Host ""
Write-Host "Para executar o ngrok:" -ForegroundColor Yellow
Write-Host "  1. Certifique-se que o servidor está rodando (npm run dev)" -ForegroundColor Cyan
Write-Host "  2. Execute: npm run ngrok" -ForegroundColor Cyan
Write-Host ""




