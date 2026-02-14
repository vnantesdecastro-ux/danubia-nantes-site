@echo off
echo ========================================
echo   GERAR URL PUBLICA COM NGROK
echo ========================================
echo.
echo Certifique-se que o servidor Next.js esta rodando na porta 3000
echo.
echo Pressione qualquer tecla para iniciar o ngrok...
pause >nul
echo.
echo Iniciando ngrok...
echo.
ngrok http 3000
echo.
echo ========================================
echo IMPORTANTE:
echo 1. Copie a URL HTTPS que apareceu acima
echo 2. Adicione no arquivo .env como:
echo    NEXT_PUBLIC_SITE_URL=https://sua-url.ngrok-free.app
echo 3. Reinicie o servidor Next.js
echo ========================================
pause




