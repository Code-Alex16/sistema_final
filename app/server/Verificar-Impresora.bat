@echo off
echo ========================================
echo    VERIFICAR CONFIGURACION DE IMPRESORA
echo ========================================
echo.
echo 1. Verificando impresoras instaladas...
echo.
wmic printer get name, default | findstr /i "epson"
if %errorlevel% neq 0 (
    echo ✗ No se encontró la impresora EPSON TM-T20II
    echo.
    echo Verifica que la impresora esté:
    echo • Encendida y conectada por USB
    echo • Instalada en el sistema
    echo • Configurada como predeterminada (opcional)
    echo.
) else (
    echo ✓ Impresora EPSON encontrada
)
echo.
echo 2. Probando impresión directa...
echo.
echo TURNO DE PRUEBA > test_print.txt
echo ET-TEST-001 >> test_print.txt
echo %date% %time% >> test_print.txt
echo.
echo Enviando a impresora...
print /D:"EPSON TM-T20II Receipt" test_print.txt
if %errorlevel% equ 0 (
    echo ✓ Comando de impresión enviado correctamente
) else (
    echo ✗ Error al enviar comando de impresión
)
echo.
echo Esperando impresion...
timeout /t 3 /nobreak >nul
echo.
echo Eliminando archivo temporal...
del test_print.txt 2>nul
echo.
echo ========================================
echo    PRUEBA COMPLETADA
echo ========================================
echo.
echo Si no se imprimió el ticket, verifica:
echo • Que la impresora esté encendida
echo • Que tenga papel
echo • Que no haya errores en la impresora
echo.
pause
