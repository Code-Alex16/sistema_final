# Documentacion Completa de la API (Que hace cada endpoint)

## 1) Base URLs

Local (XAMPP):

`http://localhost:8080/turnero_git/api/backend_api/public/index.php/api/v1`

Docker / dominio:

`http://api-pase.hep.gob.ec/api/v1`

## 2) Tipos de autenticacion

- `Bearer JWT` en header `Authorization` para endpoints protegidos.
- `Token de pantalla` para heartbeat (`X-Screen-Token` o `token_pantalla` en query).
- Endpoints publicos: no requieren token.

## 3) Endpoints de autenticacion

### `POST /auth/login`

Sirve para iniciar sesión de usuarios API (`usuarios_api`) y obtener JWT.

Body:

```json
{ "username": "admin", "password": "123456" }
```

### `POST /auth/login-personal`

Sirve para login de personal por cédula + clave (md5), devuelve JWT y foto base64.

Body:

```json
{ "cedula": "1102456789", "password": "123456" }
```

## 4) Endpoints de pantallas (operacion)

### `GET /screens` (Bearer)

Lista pantallas registradas con estado, canal y datos de conexión.

### `GET /screens/{codigo}` (Bearer)

Devuelve el detalle de una pantalla por su código.

### `POST /screens/{codigo}/heartbeat` (token de pantalla)

Actualiza `ultima_conexion` de la pantalla para marcarla activa/online.

## 5) Endpoints de streaming

### `GET /stream/config?codigo=...` (publico)

Devuelve configuración de una pantalla: canal, flags, volumen y estado de sync global.

### `GET /stream/playlist?codigo=...` o `?canal=...` (publico)

Devuelve qué debe reproducir el visor:

- `modo=sync`: contenido global forzado.
- `modo=normal`: playlist de programación activa.

### `GET /stream/screens` (publico)

Lista pantallas para selector/cliente con rutas listas de uso.

Filtros:

- `solo_activas=1|0`
- `area_codigo=...` (opcional)
- `app_base=...` (opcional, para forzar base de app)
- `api_base=...` (opcional, para forzar base de API)

Incluye en respuesta:

- `rutas_base.app_base`
- `rutas_base.api_base`
- `data[].rutas.stream_por_codigo`
- `data[].rutas.embed_por_codigo`
- `data[].rutas.stream_por_canal`
- `data[].rutas.embed_por_canal`

## 6) Endpoints de sincronizacion global (control de reproducción)

Todos requieren Bearer.

### `GET /sync`

Consulta estado actual de sincronización global.

### `POST /sync/video`

Activa sincronización global para reproducir un solo video en todas las pantallas.

Body:

```json
{ "id_video": 1, "volumen": 60 }
```

### `POST /sync/playlist`

Activa sincronización global con playlist manual.

Body:

```json
{
  "volumen": 55,
  "items": [
    { "id_video": 1, "orden": 1 },
    { "id_video": 2, "orden": 2 }
  ]
}
```

### `POST /sync/off`

Desactiva sync global y vuelve a modo normal por canal/programación.

## 7) Endpoints de llamados y turnos (general)

### `POST /calls` (Bearer)

Crea un llamado directamente en estado `llamado` y emite evento.

### `POST /turns/register` (Bearer)

Registra turno en estado `en_espera` y emite evento `turn_registered`.

### `POST /turns/{id_llamado}/call` (publico actualmente)

Marca turno existente como `llamado` y emite evento para tableros/visor.

### `PATCH /turns/{id_llamado}/status` (Bearer)

Actualiza estado (`en_espera`, `llamado`, `atendido`, `cancelado`, `ausente`).

### `GET /calls/area/{area}` (Bearer)

Lista los últimos llamados por área.

### `GET /turns/area/{area}/board` (publico)

Snapshot de tablero por área para pintar pantalla de turnero.

### `GET /turns/area/{area}/stream` (publico, SSE)

Stream de eventos en tiempo real para turnero.

Query recomendada:

- `from_now=1` para no traer histórico viejo al conectar.

## 8) Endpoints de turno diario de emergencia (ET-###)

### `POST /turns/daily/emergency` (publico)

Crea turno diario en `turno_diario` y espejo en `llamados_pacientes`.

Formato de código: `ET-001`, `ET-002`, ...

Body mínimo:

```json
{ "cedula": "1102456789" }
```

Body recomendado:

```json
{
  "cedula": "1102456789",
  "id_categoria_turno": 12,
  "id_grupo": 5,
  "paciente_nombre": "Juan Perez",
  "doctor_nombre": "Dr Lopez",
  "modulo_nombre": "2",
  "area_codigo": "TRIAGE",
  "prioridad": "normal"
}
```

Si la cédula ya tiene turno pendiente, responde `409` con mensaje `TIENE UN TURNO PENDIENTE`.

### `POST /turns/daily/emergency/{id_turno_diario}/call` (publico)

Llama un turno diario por ID y emite evento `patient_call`.

### `POST /turns/daily/emergency/code/{turno_codigo}/call` (publico)

Llama un turno diario por código (ejemplo `ET-001`).

## 9) Endpoints Admin - canales

Todos requieren Bearer.

### `GET /admin/channels`

Lista canales.

### `POST /admin/channels`

Crea canal.

Body:

```json
{ "nombre": "Canal Consulta", "slug": "consulta-externa", "descripcion": "Canal principal" }
```

### `PATCH /admin/channels/{id}/status`

Activa/inactiva canal.

Body:

```json
{ "estado": 1 }
```

## 10) Endpoints Admin - videos

Todos requieren Bearer.

### `GET /admin/videos`

Lista videos.

Incluye metadatos guardados:

- `duracion_seg`
- `peso_bytes`
- `peso_mb`

### `POST /admin/videos/upload`

Sube video (`multipart/form-data`).

Campos:

- `titulo`
- `video` (**solo mp4**, maximo **50MB**)

Validaciones de API:

- formato permitido: `.mp4`
- tamaÃ±o mÃ¡ximo: `50MB` (`52428800` bytes)
- al subir guarda metadatos:
  - `duracion_seg` (segundos)
  - `peso_bytes`

Migracion recomendada:

- `C:\xampp\htdocs\turnero_git\api\MIGRACION_VIDEOS_METADATOS.sql`
- tamaño máximo: `50MB` (`52428800` bytes)

### `PATCH /admin/videos/{id}/status`

Activa/inactiva video.

Body:

```json
{ "estado": 1 }
```

### `DELETE /admin/videos/{id}`

Elimina video de forma definitiva:

- borra registro en `esq_notificaciones.videos`
- quita referencias en `esq_notificaciones.programacion_detalle`
- intenta borrar el archivo físico del video

Respuesta incluye:

- `archivo_encontrado`
- `archivo_eliminado`
- `archivo_resuelto`

## 11) Endpoints Admin - pantallas

Todos requieren Bearer.

### `GET /admin/screens`

Lista pantallas (vista administrativa).

### `GET /admin/screens/{id}`

Detalle de pantalla por ID.

### `POST /admin/screens`

Crea pantalla.

Body:

```json
{
  "codigo": "TRIAGE-01",
  "nombre": "Pantalla Triage",
  "ubicacion": "Sala Espera",
  "id_canal": 1,
  "volumen": 50
}
```

### `PUT /admin/screens/{id}`

Actualiza datos de pantalla.

### `PATCH /admin/screens/{id}/status`

Activa/inactiva pantalla.

### `DELETE /admin/screens/{id}`

Elimina pantalla.

## 12) Endpoints Admin - programaciones

Todos requieren Bearer.

### `GET /admin/schedules`

Lista programaciones.

### `GET /admin/schedules/{id}`

Detalle de programación + playlist.

### `POST /admin/schedules`

Crea programación y detalle de videos.

Body ejemplo:

```json
{
  "id_canal": 1,
  "nombre": "Matutina",
  "fecha_inicio": "2026-04-05 08:00:00",
  "fecha_fin": "2026-04-05 20:00:00",
  "videos": [1, 2],
  "ordenes": { "1": 1, "2": 2 }
}
```

### `PUT /admin/schedules/{id}`

Actualiza cabecera y reemplaza detalle de videos.

### `DELETE /admin/schedules/{id}`

Elimina programación y su detalle.

## 13) Visor, embed y turnero

### Visor

`/streams/index.php?codigo=TRIAGE-01&api_base=/api/v1`

### Embed

`/streams/embed.php?codigo=TRIAGE-01&overlay=0&muted=1&fit=contain&api_base=/api/v1`

### Turnero

`/streams/turnero.php?codigo=TRIAGE-01&area=TRIAGE`

## 14) Recomendaciones de uso

- Para pruebas admin, haz login con `POST /auth/login` y usa Bearer token.
- Para streaming/visor en distintos entornos, usa `api_base` relativo (`/api/v1`) cuando sea posible.
- Para descubrir rutas correctas por host/entorno, usa primero `GET /stream/screens`.
