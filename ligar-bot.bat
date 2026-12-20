@echo off
title PF-Gaming Bot
cd /d "%~dp0"
if not exist node_modules (
  echo Primeira vez: instalando as dependencias...
  call npm.cmd install
  if errorlevel 1 (
    echo.
    echo Erro ao instalar. Confira se o Node.js esta instalado.
    pause
    exit /b 1
  )
)
echo Ligando o PF-Gaming Bot...
echo Deixe esta janela aberta para o bot continuar online.
echo Para desligar, feche esta janela ou aperte Ctrl+C.
echo.
node src\index.js
echo.
echo O bot desligou. Aperte qualquer tecla para fechar.
pause >nul
