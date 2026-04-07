@echo off
echo ========================================
echo    INICIAR SERVICIO DE IMPRESION
echo ========================================
echo.
echo Iniciando servicio de impresion...
echo.
cd /d "%~dp0"
start "Servicio de Impresion" node print-server.js
echo.
echo Esperando que el servicio inicie...
timeout /t 3 /nobreak >nul
echo.
echo Servicio iniciado en http://localhost:3001
echo.
echo Puede cerrar esta ventana.
echo El servicio seguira corriendo en segundo plano.
pause
