@echo off
REM Script para executar ngrok
REM Coloque o ngrok.exe na pasta do projeto ou ajuste o caminho abaixo

cd /d "%~dp0\.."

echo Verificando ngrok.exe na pasta do projeto...
if exist "ngrok.exe" (
    echo ngrok encontrado! Iniciando...
    echo.
    ngrok.exe http 3000
) else (
    echo ngrok.exe nao encontrado na pasta do projeto.
    echo.
    echo Opcoes:
    echo 1. Baixe o ngrok em: https://ngrok.com/download
    echo 2. Coloque o ngrok.exe nesta pasta: %CD%
    echo 3. Ou use: npm run tunnel (LocalTunnel)
    echo.
    pause
)




