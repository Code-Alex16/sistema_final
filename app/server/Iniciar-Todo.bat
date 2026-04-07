@echo off
echo ========================================
echo    INICIAR SISTEMA COMPLETO
echo ========================================
echo.
echo Verificando Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ✗ Node.js no encontrado
    echo Por favor instala Node.js desde https://nodejs.org
    pause
    exit /b 1
)
echo ✓ Node.js encontrado
echo.
echo Verificando dependencias...
if not exist "node_modules" (
    echo Instalando dependencias...
    npm install
)
echo ✓ Dependencias instaladas
echo.
echo Iniciando sistema...
call Iniciar-Sistema.bat
