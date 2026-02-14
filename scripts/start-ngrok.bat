@echo off
echo ========================================
echo   INICIAR NGROK
echo ========================================
echo.
echo Certifique-se que o servidor Next.js esta rodando na porta 3000
echo Pressione qualquer tecla para iniciar o ngrok...
echo (Ou pressione Ctrl+C para cancelar)
echo.
pause >nul
echo.
echo Iniciando ngrok...
echo.

cd /d "%~dp0\.."

if exist "ngrok.exe" (
    echo Executando: ngrok.exe http 3000
    echo.
    ngrok.exe http 3000
) else if exist "C:\Users\victo\Downloads\ngrok.exe" (
    echo Executando: C:\Users\victo\Downloads\ngrok.exe http 3000
    echo.
    C:\Users\victo\Downloads\ngrok.exe http 3000
) else (
    echo.
    echo ERRO: ngrok.exe nao encontrado!
    echo.
    echo Procurando ngrok...
    where.exe ngrok 2>nul
    if errorlevel 1 (
        echo.
        echo ngrok nao encontrado no PATH.
        echo.
        echo Baixe em: https://ngrok.com/download
        echo Coloque o ngrok.exe na pasta do projeto: %CD%
    )
    echo.
    pause
    exit /b 1
)
