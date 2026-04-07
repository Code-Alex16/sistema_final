# Proyecto Sistema de Turnos

Proyecto frontend para la gestión de pantallas, turnos y modificación de interfaces del Hospital. Construido con React, nodejs

## Índice
- [Requisitos Previos](#-requisitos-previos)
- [Instalación y Ejecución](#-cómo-usar-instalación-y-ejecución)
- [Reglas de Enrutamiento](#-rutas-y-enrutamiento)
- [Flujo de Trabajo (Git)](#-cómo-subir-cambios)
- [Arquitectura del Proyecto](#-estructura-del-proyecto)

---

## Requisitos Previos

Asegúrate de tener instalado en tu entorno local:

- **Node.js**: Versión `24.x LTS` (Estrictamente necesario para garantizar la estabilidad).
- **Gestor de paquetes**: `npm` (Viene incluido con Node.js).
- **Git**: Por línea de comandos o GitHub Desktop.

---

## Cómo Usar (Instalación y Ejecución)

Sigue estos pasos para levantar el entorno de desarrollo local:

### 1. Clona el repositorio
```bash
git clone [https://github.com/Code-Alex16/HEP-SIS.git](https://github.com/Code-Alex16/HEP-SIS.git)
```
### 2. Accede a la carpeta del proyecto
```Bash
cd HEP-SIS
```

### 3. Instala las dependencias
```Bash
npm install
```
### 4. Ejecuta el proyecto en modo desarrollo
```Bash
npm run dev
```

## 🧭 Rutas y Enrutamiento
El proyecto utiliza `react-router-dom` v7. Todas las rutas están centralizadas en el archivo `src/router/AppRouter.jsx`. 

Para acceder a una interfaz en el entorno de desarrollo, simplemente añade la ruta al final de tu localhost (ejemplo: `http://localhost:5127/turnero`).

A continuación, el mapa de rutas disponibles y a qué módulo (Feature) pertenecen:

| Ruta | Módulo (Feature) | Descripción / Componente |
| :--- | :--- | :--- |
| `/` | **Navegación** | Redirige automáticamente a `/turnero`. |
| `/turnero` | **Turneros** | Pantalla principal para que el paciente solicite su turno (`KioskoPage`). |
| `/enfermeria` | **Enfermería** | Panel de control para el personal de enfermería (`PanelEnfermeria`). |
| `/turnos` | **Sala de Espera** | Pantalla global para mostrar los llamados a pacientes (`TurnoGeneral`). |
| `/turnos-medicos` | **Sala de Espera** | Pantalla específica de llamados para consultorios médicos (`TurnosMedicos`). |
| `/turnos-enfermeria` | **Sala de Espera** | Pantalla específica de llamados para triaje/enfermería (`TurnosEnfermeria`). |
| `/*` | **Global** | Página de error 404 (`ErrorPage`) para rutas no encontradas. |

Para acceder a una ruta en desarrollo, escríbela al final del localhost. Por ejemplo:
```Bash
http://localhost:5127/login

http://localhost:5127/sala-espera
```

## Cómo Subir Cambios (Git Flow)
Regla de Oro: Los nombres de las ramas deben ir siempre en minúsculas y separados por guiones (kebab-case) para evitar conflictos en servidores Linux.

### 1. Crear una nueva rama
Cada nueva funcionalidad debe ir en su propia rama. Créala desde la terminal:

```Bash
git checkout -b feature/{nombre-funcionalidad}
```

Ejemplos correctos:

```Bash
git checkout -b feature/login
git checkout -b feature/sala-espera
git checkout -b feature/triaje-emergencia
```

### 2. Verificar tu rama actual
Al listar las ramas, aquella que tenga el símbolo * es en la que estás posicionado actualmente:

```Bash
git branch
```

Salida esperada:

```Bash
* feature/login
  main
```

### 3. Subir la rama al repositorio
Una vez finalizada tu funcionalidad y hechos los commits, súbela con:

```Bash
git push origin feature/{nombre-funcionalidad}
```

Finalmente, dirígete a GitHub y crea un Pull Request (PR) hacia la rama main para la revisión de código y posterior merge.

## Estructura del Proyecto (Arquitectura Basada en Features)
El proyecto está diseñado para escalar de forma modular. Se prohíbe el uso de mayúsculas en los nombres de carpetas.

### src/shared/
Contiene la lógica, servicios (API/WebSockets) y componentes genéricos compartidos a lo largo de toda la aplicación (ej. Header, Botones, useClock).

### src/features/
Directorio destinado a encapsular la lógica de negocio por módulos (dominios).
Cada módulo es independiente y no debe importar archivos internos de otra feature.
Estructura interna de una Feature:

```text
nombre-feature/
├── components/   # Componentes inteligentes exclusivos de este módulo
├── hooks/        # Hooks exclusivos (Opcional)
├── services/     # Llamadas a la API exclusivas (Opcional)
└── index.js      # Archivo barril para exportar públicamente
```

### src/pages/
Son componentes "tontos" o contenedores. Su única función es importar las piezas necesarias desde features/ y shared/ para armar la vista completa que será consumida por el enrutador.

### src/router/
Configuración centralizada de las rutas de acceso (AppRouter.jsx).

## Árbol de Directorios (Ejemplo)
```text
src/
├── features/
│   ├── enfermeria/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   │   └── enfermeriaService.js
│   │   └── index.js
│   ├── sala-espera/
│   └── turneros/
├── shared/
│   ├── components/
│   ├── hooks/
│   │   ├── useClock.js
│   │   └── useWebSocket.js
│   ├── services/
│   │   ├── api.js           <-- Configuración global Axios/Fetch
│   │   └── websocket.js
│   └── utils/
├── pages/
│   ├── ErrorPage.jsx
│   └── SalaEsperaPage.jsx
├── router/
│   └── AppRouter.jsx
├── App.jsx
└── main.jsx

```