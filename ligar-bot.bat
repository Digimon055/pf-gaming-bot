@echo off
title PF-Gaming Bot
cd /d "%~dp0"
echo Ligando o PF-Gaming Bot...
echo Deixe esta janela aberta para o bot continuar online.
echo Para desligar, feche esta janela ou aperte Ctrl+C.
echo.
node src\index.js
echo.
echo O bot desligou. Aperte qualquer tecla para fechar.
pause >nul
