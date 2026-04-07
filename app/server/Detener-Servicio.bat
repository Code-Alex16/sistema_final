@echo off
echo ========================================
echo    DETENER SERVICIO DE IMPRESION
echo ========================================
echo.
echo Deteniendo servicio de impresion...
echo.
taskkill /F /IM node.exe 2>nul
echo.
echo Servicio detenido.
echo.
pause
