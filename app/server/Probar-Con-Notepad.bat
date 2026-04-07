@echo off
echo ========================================
echo    PRUEBA ALTERNATIVA DE IMPRESORA
echo ========================================
echo.
echo Creando archivo de prueba...
echo.
echo TURNO DE PRUEBA > test_print.txt
echo ET-001 >> test_print.txt
echo %date% %time% >> test_print.txt
echo.
echo Abriendo bloc de notas para imprimir...
echo.
notepad /p test_print.txt
echo.
echo Esperando impresion...
timeout /t 3 /nobreak >nul
echo.
echo Eliminando archivo temporal...
del test_print.txt 2>nul
echo.
echo Prueba completada.
pause
