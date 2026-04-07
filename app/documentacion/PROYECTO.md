# Sistema de Turnos - Hospital de Especialidades Portoviejo

## Descripción

Sistema de gestión de turnos para el Hospital de Especialidades Portoviejo (HEP). Permite la generación de turnos electrónicos, gestión de triaje, chiamado de pacientes y visualización en salas de espera.

---

## Tecnologías Usadas

| Tecnología | Versión | Descripción |
|------------|---------|-------------|
| React | 19.2.4 | Framework de UI |
| Vite | 8.0.1 | Build tool y servidor de desarrollo |
| React Router | 7.13.2 | Enrutamiento |
| Lucide React | 1.7.0 | Iconos |
| Fetch API | Native | Cliente HTTP (sin axios) |

---

## Estructura del Proyecto

```
src/
├── config/
│   └── config.json           # Configuración de API y endpoints
├── features/
│   ├── chiamada-turnos/      # Paneles de enfermería/médico
│   │   └── components/
│   │       ├── PanelEnfermeria/
│   │       ├── PanelMedico/
│   │       ├── PanelTriaje/
│   │       └── FilaTurnos/
│   ├── Login/                # Componentes de autenticación
│   ├── PanelAdministrador/   # Admin de pantallas
│   ├── sala-espera/          # Salas de espera
│   │   └── components/
│   │       ├── turnos/       # TurnosGeneral, TurnosMedico, TurnoEnfermeria
│   │       ├── lista/        # TurnoList
│   │       ├── cards/        # TurnoCard
│   │       └── modal/
│   └── turnero/              # Kiosko para generar turnos
├── pages/                    # Páginas principales
├── router/                   # Configuración de rutas
├── shared/
│   ├── api/                 # httpClient, apiService
│   ├── components/          # Header, MediaPanel, etc.
│   ├── hooks/               # useApiHealthCheck
│   └── utils/               # broadcastService
└── App.jsx                  # Componente raíz
```

---

## Configuración API

### Base URL
- **API**: `https://api-pase.hep.gob.ec/api`
- **Streaming**: `https://api-pase.hep.gob.ec/streaming`

### Endpoints

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/auth/login-personal` | POST | Inicio de sesión |
| `/screens` | GET | Listar pantallas |
| `/screens/{codigo}` | GET | Obtener pantalla por código |
| `/calls` | POST | Crear llamado |
| `/calls/area/{area_codigo}` | GET | Obtener llamados por área |
| `/turns/daily/emergency` | POST | Crear turno de emergencia |
| `/turns/daily/emergency/{id}/call` | POST | Llamar turno por ID |
| `/turns/daily/emergency/code/{codigo}/call` | POST | Llamar turno por código |
| `/turns/area/{area}/board` | GET | Obtener tablero de turnos |
| `/turns/area/{area}/stream` | GET | Stream de turnos (SSE) |

---

## Rutas del Sistema

| Ruta | Descripción |
|------|-------------|
| `/` | Redirige a `/turnero` |
| `/login` | Página de inicio de sesión |
| `/turnero` | Kiosko para generar turnos (default triaje) |
| `/turnero/:area` | Kiosko con área específica |
| `/turnos` | Sala de espera general (triaje) |
| `/turnos/:area` | Sala de espera por área |
| `/turnos-medico` | Sala de espera para médicos |
| `/turnos-enfermero` | Sala de espera para enfermeros |
| `/enfermeria` | Panel general de enfermería |
| `/enfermeria/triaje` | Panel de triaje |
| `/enfermeria/medico` | Panel de médico |
| `/admin/pantallas` | Administración de pantallas |
| `/admin/pantallas/:id` | Editar pantalla |
| `/admin/perfil` | Perfil de usuario |
| `/admin/sincronizacion` | Sincronización de contenido |

---

## Flujo de Usuario

```
1. Paciente llega al hospital
   ↓
2. Se dirige al Turnero (/turnero o /turnero/emergencia)
   ↓
3. Ingresa su cédula y selecciona servicio
   ↓
4. Genera turno (ET-001, ET-002, etc.)
   ↓
5. Va a sala de espera (/turnos)
   ↓
6. Enfermero de triaje (/enfermeria/triaje) llama al paciente
   ↓
7. Asigna prioridad según escala de Manchester
   ↓
8. Paciente pasa a sala de espera
   ↓
9. Médico (/enfermeria/medico) llama al paciente
   ↓
10. Paciente es atendido
```

---

## Funcionalidades Implementadas

### ✅ Completado

1. **Generación de Turnos**
   - Kiosko con teclado numérico
   - Validación de cédula
   - Selección de servicio

2. **Rutas Dinámicas**
   - `/turnero/:area` - Turnero por área
   - `/turnos/:area` - Sala de espera por área

3. **Paneles de Llamado**
   - Panel de Triaje (solo turnos sin triar)
   - Panel de Médico (solo turnos triados)
   - Panel General (ambos)

4. **Audio Distribuido (BroadcastChannel)**
   - Cuando se llama desde `/enfermeria/triaje`, suena en `/turnos` y `/turnos-enfermero`
   - Cuando se llama desde `/enfermeria/medico`, suena en `/turnos` y `/turnos-medico`

5. **Deduplicación de Turnos**
   - Elimina turnos duplicados en las listas
   - Usa campo único: `id_turno`, `id`, `turno_codigo`, `codigo`

6. **Normalización de Datos**
   - Manejo de respuestas `{ok: true, data: [...]}`
   - Normalización de campos de pantalla

7. **Audio de Anuncios**
   - `speakMessage()` reproduce mensaje por voz
   - Anuncia turno, prioridad y destino

---

## Problemas Conocidos

### 🔴 Pendientes

1. **Admin Panel - No muestra datos**
   - Los logs en consola muestran `[Admin] Fetching screens...` pero no carga
   - Posible problema: estructura del JSON o error de la API
   - **Debug**: Revisar consola del navegador para mensajes `[Admin]`

2. **CSS - Barras de turnos pegadas**
   - Cuando hay dos turnos llamados, las barras `turno-fijo-barra` aparecen pegadas
   - Necesita ajustar estilos en `SalaEspera.css`

3. **BroadcastChannel no funcional**
   - Los mensajes entre pestañas no se reciben correctamente
   - **Debug**: Revisar consola para mensajes `[TurnosGeneral] Received LLAMAR_TRIAGE`

4. **SSE no integrado**
   - El servicio SSE está creado en `src/shared/utils/sseService.js`
   - No está conectado a los componentes para reemplazar polling
   - **Para integrar**: Importar y usar `sseService.connect(area, callback)` en cada componente

---

## Cambios Recientes (2026-04-04)

### ✅ Implementado

1. **Fix: Duplicación de turnos al llamar**
   - Los paneles de enfermería ahora usan `turnsApi.board` en lugar de `callsApi.byArea`
   - Esto evita que se muestre el historial de chamados y solo muestra turnos pendientes
   - Archivos modificados:
     - `PanelEnfermera.jsx`
     - `PanelTriaje.jsx`
     - `PanelMedico.jsx`

2. **SSE - Server-Sent Events (IMPLEMENTADO)**
   - Se agregó función para usar streaming en tiempo real
   - Endpoint: `/turns/area/{area}/stream?from_now=1`
   - Reemplaza polling para mejor eficiencia
   - Ubicación: `src/shared/utils/sseService.js`
   - **Estado**: Implementado pero NO integrado aún en componentes
   - **Para usar**: Importar `sseService` y llamar `connect(area, callback)`

---

## Comandos de Desarrollo

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev

# Build para producción
npm run build

# Vista previa del build
npm run preview

# Linting
npm run lint
```

---

## Notas Técnicas

### Autenticación
- Token almacenado en `localStorage` con key `jwt_token`
- Se incluye automáticamente en todas las peticiones (excepto login)
- Error 401 retorna si el token expira

### Áreas Soportadas
- `TRIAGE` (default)
- `EMERGENCIA`
- `SALA_ESPERA`
- `FARMACIA`

### Estados de Turno
- **Normal**: Color blanco
- **Prioridad baja**: Verde
- **Urgente**: Amarillo
- **Emergencia**: Naranja/Rojo

### Escala de Manchester (Triaje)
| Código | Color | Prioridad |
|--------|-------|-----------|
| 1 | Rojo | Resucitación |
| 2 | Naranja | Emergente |
| 3 | Amarillo | Urgente |
| 4 | Verde | Menos urgente |
| 5 | Azul | No urgente |

---

## Dependencias del Proyecto

```json
{
  "axios": "^1.14.0",
  "lucide-react": "^1.7.0",
  "react": "^19.2.4",
  "react-dom": "^19.2.4",
  "react-router-dom": "^7.13.2"
}
```

---

## Build Actual

✅ **Build exitoso**: `vite build` completado sin errores

---

*Documentación generada automáticamente - 2026*
