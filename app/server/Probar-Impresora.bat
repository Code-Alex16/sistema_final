@echo off
echo ========================================
echo    PRUEBA DE IMPRESORA EPSON TM-T20II
echo ========================================
echo.
echo Verificando impresora...
echo.
echo Nombre de la impresora: EPSON TM-T20II Receipt
echo.
echo Creando archivo de prueba...
echo.
echo TURNO DE PRUEBA > test_print.txt
echo ET-001 >> test_print.txt
echo %date% %time% >> test_print.txt
echo.
echo Enviando a impresora...
echo.
print /D:"EPSON TM-T20II Receipt" test_print.txt
echo.
echo Esperando impresion...
timeout /t 3 /nobreak >nul
echo.
echo Eliminando archivo temporal...
del test_print.txt 2>nul
echo.
echo Prueba completada. Revisa si se imprimio el ticket.
pause
