@echo off
echo ========================================
echo    SERVICIO DE IMPRESION EPSON TM-T20II
echo ========================================
echo.
echo Iniciando servicio...
echo.
cd /d "%~dp0"
node print-server.js
pause
