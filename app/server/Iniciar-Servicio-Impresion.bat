@echo off
echo Iniciando servicio de impresion...
cd /d "%~dp0"
start "Servicio de Impresion" node print-server.js
echo.
echo Servicio de impresion activo en http://localhost:3001
echo.
echo Mantenga esta ventana abierta mientras use el kiosko.
echo Para detener el servicio, cierre esta ventana.
pause
