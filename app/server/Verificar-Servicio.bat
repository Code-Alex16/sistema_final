@echo off
echo ========================================
echo    VERIFICAR SERVICIO DE IMPRESION
echo ========================================
echo.
echo Verificando si el servicio está activo...
echo.
curl -s http://localhost:3001/test >nul 2>&1
if %errorlevel% equ 0 (
    echo ✓ Servicio de impresión activo
) else (
    echo ✗ Servicio de impresión NO activo
    echo.
    echo Iniciando servicio...
    echo.
    cd /d "%~dp0"
    start "Servicio de Impresion" node print-server.js
    timeout /t 3 /nobreak >nul
    echo.
    echo Verificando nuevamente...
    curl -s http://localhost:3001/test >nul 2>&1
    if %errorlevel% equ 0 (
        echo ✓ Servicio iniciado correctamente
    ) else (
        echo ✗ Error al iniciar el servicio
    )
)
echo.
pause
