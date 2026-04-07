@echo off
echo ========================================
echo    SISTEMA DE IMPRESION KIOSKO
echo ========================================
echo.
echo 1. Verificando servicio de impresión...
echo.
curl -s http://localhost:3001/test >nul 2>&1
if %errorlevel% equ 0 (
    echo ✓ Servicio de impresión ya está activo
) else (
    echo ✗ Servicio no activo, iniciando...
    cd /d "%~dp0"
    start "Servicio de Impresion" node print-server.js
    timeout /t 3 /nobreak >nul
    echo ✓ Servicio iniciado
)
echo.
echo 2. Abriendo página de prueba...
echo.
start "" "probar-impresion.html"
echo.
echo ========================================
echo    SISTEMA LISTO PARA IMPRIMIR
echo ========================================
echo.
echo • Servicio activo en: http://localhost:3001
echo • Página de prueba abierta en tu navegador
echo • Para probar la impresión, usa la página web
echo • Para detener el servicio, ejecuta Detener-Servicio.bat
echo.
echo Presiona cualquier tecla para salir...
pause >nul
