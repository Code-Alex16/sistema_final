# Registro de Cambios

## 2026-04-05

### CSS - Fix Layout (REESTRUCTURADO COMPLETO)

#### LayoutAdmin.css (src/components/)
- Reescrito completamente
- `.layout-admin`: `display: flex`, `height: 100vh`, `width: 100vw`, `overflow: hidden`
- `.layout-admin__sidebar`: `width: 240px`, `height: 100%`, `flex-shrink: 0`
- `.layout-admin__content`: `flex: 1`, `height: 100%`, `overflow-y: auto`, `padding: 18px`

#### LayoutAdmin.jsx (src/components/)
- Agregado import `./LayoutAdmin.css` (importación faltante)
- Estructura con wrapper `<div className="layout-admin__sidebar">` para el Sidebar
- Eliminado prop `className` directo del Sidebar

#### Sidebar.css (src/features/PanelAdministrador/components/Sidebar/)
- Reescrito completamente
- Reducido tamaño de elementos:
  - `sidebar__top`: `min-height: 88px` → `60px`
  - `sidebar__avatar`: `62px` → `40px`
  - `sidebar__menu-btn`: `42px` → `32px`
  - `nav-item padding`: `14px 12px` → `10px 12px`
  - `nav gap`: `6px` → `4px`
- Agregado `.sidebar__avatar-img` para imagen de usuario
- Agregado `display: flex` y `flex-direction: column` en `.sidebar`

#### Sidebar.jsx (src/features/PanelAdministrador/components/Sidebar/)
- Eliminado `style={{ width }}` (antes usaba CSS inline)
- Ahora usa clases CSS puras (`.sidebar`, `.sidebar--collapsed`)
- Iconos reducidos: Menu (24→18/20), Nav items (20→18)
- Agregado lectura de datos desde localStorage:
  - `user_foto` para imagen de perfil
  - `user_nombre` para nombre de usuario
  - `user_rol` para rol de usuario
- Renderizado condicional de imagen o fallback

### CSS - Pages Admin

#### PanelAdministrador.css (src/features/PanelAdministrador/pages/)
- Quitado `flex: 1`
- Estructura simplificada: `display: flex`, `flex-direction: column`, `gap: 18px`

#### PerfilPage.css (src/features/PanelAdministrador/pages/)
- Quitado `flex: 1`
- Estructura simplificada: `display: flex`, `flex-direction: column`, `gap: 24px`

### Lógica - Panel Enfermería

#### PanelEnfermera.jsx (src/features/llamada-turnos/components/PanelEnfermeria/)
- Cambiado de `callsApi.byArea` a `turnsApi.board` para obtener turnos
- Mantiene `callsApi.create` para registrar llamadas
- Limpiado código: eliminadas funciones sin usar (`getTurnoKey`, `eliminarDuplicados`)
- Removidos `console.log` innecesarios

### Limpieza de Console Logs

- **usePantallasAdminState.js**: Eliminados mensajes `[Admin]`
- **sseService.js**: Eliminados mensajes `[SSE]`
- **TurnosMedico.jsx**: Eliminado mensaje de broadcast
- **TurnoEnfermeria.jsx**: Eliminado mensaje de broadcast
- **TurnosGeneral.jsx**: Eliminados mensajes de broadcast

### Limpieza de Código

- **PanelAdministrador.jsx**: Eliminado import sin usar (`useNavigate`)
- **PerfilPage.jsx**: Simplificada estructura, eliminado wrapper innecesario
- **EditPantallaPage.jsx**: Simplificada estructura, eliminado wrapper innecesario

---

## 2026-04-06

### API - Endpoint para Cambiar Estado de Turno

#### config.json (src/config/)
- Agregado endpoint: `updateStatus: "/turns/{id}/status"`

#### httpClient.js (src/shared/api/)
- Agregado método `httpPatch` para peticiones PATCH

#### apiService.js (src/shared/api/)
- Agregado método `turnsApi.updateStatus(id, estado)` para cambiar estado de turno
- Estados permitidos: `en_espera`, `llamado`, `atendido`, `cancelado`, `ausente`

### PanelTriaje.jsx - Mejoras de Estado

- Agregada función `cambiarEstadoTurno` para cambiar estado via select
- El btn_ok ahora cambia el estado a `llamado` al asignar triaje
- Integración con TurnoFila para mostrar select de estado

### PanelMedico.jsx - Mejoras de Estado

- Agregada función `cambiarEstadoTurno` para cambiar estado via select
- Nueva función `atenderTurno` que cambia estado a `atendido`
- El btn_ok ahora llama a `atenderTurno`
- Integración con TurnoFila para mostrar select de estado

### PanelEnfermera.jsx - Mejoras de Estado

- Agregada función `cambiarEstadoTurno` para cambiar estado via select
- Pasaje de prop `onCambiarEstado` a TurnoFila

### TurnoFila.jsx - Nuevo Componente

- Agregado select para cambiar estado del turno
- Opciones disponibles: `Llamado`, `Ausente`, `Atendido`, `Cancelado`
- Nueva prop `onCambiarEstado` para manejar cambios
- Función `getEstado` para obtener estado actual del turno

### KioskoPanel.jsx - Validación de Cédula

- Agregada función `tienePatronInvalido` para detectar dígitos repetidos
- Agregada función `mostrarModalInvalido` para mostrar error
- Validación durante el ingreso: muestra modal si detecta patrones como `0000`, `1111`, etc.
- El regex `^(\d)\1+$` detecta cualquier dígito repetido consecutivamente

### CSS - Estilos para Select de Estado

#### PanelEnfermeria.css
- Agregados estilos para `.select-estado`:
  - `padding: 8px 10px`
  - `border-radius: 6px`
  - `border: 1px solid #ccc`
  - `background: #fff`
  - `color: #333`
  - `font-size: 13px`
  - `cursor: pointer`
  - Focus: `border-color: #2c5d9e`

### Notas Adicionales

- El problema de CSS se solucionó faltando la importación del archivo CSS en LayoutAdmin.jsx
- La estructura flexbox con `align-items: stretch` asegura que sidebar y content ocupen toda la altura
- El Sidebar ahora muestra la foto del usuario desde `localStorage.user_foto`

### Flujo de Estados de Turno

| Acción | Estado Cambia a | Panel |
|--------|----------------|-------|
| Crear turno | `en_espera` | - |
| btn_llamar | `llamado` | PanelTriaje/Medico |
| btn_ok (Triaje) | `llamado` | PanelMedico |
| btn_ok (Médico) | `atendido` | Desaparece |
| **Select** | Cualquier estado | Todos los paneles |

---

## 2026-04-06 (Continuación)

### Filtros de Estado en Salas de Espera

#### TurnosGeneral.jsx, TurnoEnfermeria.jsx, TurnosMedico.jsx
- Agregado filtro en `fetchTurnos` para excluir turnos con estado `atendido` o `cancelado`
- Filtro: `estado !== 'atendido' && estado !== 'cancelado'`

### Unificación de Tiempos de Overlay

- Cambiados todos los `setTimeout` de 6000ms a 10000ms para consistencia
- Archivos afectados:
  - TurnosGeneral.jsx (líneas 81, 106, 144)
  - TurnoEnfermeria.jsx (líneas 79, 112)
  - TurnosMedico.jsx (líneas 81, 116)

### Fix - Select de Estado en TurnoFila

#### TurnoFila.jsx
- Convertido `estadoActual` de variable derivada a estado local con `useState`
- Agregado `useEffect` para actualizar el estado cuando `turno.estado` cambia
- Esto soluciona el problema de que el select no actualizaba visualmente después de un cambio

### Problema Conocido - Código Duplicado

**Descripción**: El backend puede crear turnos con códigos duplicados si el paciente genera un turno cuando ya existe uno activo.

**Causa**: El endpoint `POST /turns/daily/emergency` no valida códigos existentes antes de crear uno nuevo.

**Impacto**: Puede haber confusión en salas de espera mostrando el mismo código para turnos diferentes.

**Solución sugerida (Backend)**: Implementar lógica para:
1. Verificar el último código usado en el área del paciente
2. Generar el siguiente código secuencial automáticamente
3. O rechazar la creación si ya existe un turno activo para ese paciente

### Pendientes por Investigar

- El select de estado en TurnoFila podría no reflejar el valor correcto después de `updateStatus` -需 verificar en tiempo de ejecución
