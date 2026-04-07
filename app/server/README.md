# Servicio de Impresión para Kiosko Hospitalario

## Descripción
Servicio Node.js que permite imprimir tickets térmicos directamente a una impresora Epson TM-T20II desde una aplicación React.

## Instalación
1. Asegúrate de tener Node.js instalado
2. Ejecuta `npm install` en esta carpeta para instalar las dependencias

## Uso
1. Ejecuta `Iniciar-Servicio.bat` para iniciar el servicio
2. El servicio estará disponible en http://localhost:3001
3. La aplicación React se conectará automáticamente a este servicio

## Archivos importantes
- `print-server.js`: Servidor principal
- `package.json`: Dependencias del proyecto
- `Iniciar-Servicio.bat`: Script para iniciar el servicio
- `Detener-Servicio.bat`: Script para detener el servicio
- `Probar-Impresora.bat`: Script para probar la impresora
- `test-print.json`: Archivo de prueba

## Endpoints
- `GET /test`: Verificar que el servicio está activo
- `POST /imprimir-turno`: Imprimir un ticket

## Formato del ticket
El ticket incluye:
- Título: "TURNO"
- Código del turno (ej: ET-001)
- Fecha y hora
- Separadores visuales

## Solución de problemas
1. Si la impresión no funciona, verifica que la impresora esté encendida y conectada
2. Ejecuta `Probar-Impresora.bat` para verificar que la impresora funciona
3. Si hay errores de conexión, asegúrate de que el puerto 3001 no esté en uso

## Dependencias
- express: Servidor web
- cors: Manejo de CORS
- fs: Sistema de archivos
- path: Rutas de archivos
- child_process: Ejecución de comandos
