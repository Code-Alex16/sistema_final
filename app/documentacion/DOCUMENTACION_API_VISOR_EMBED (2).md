# Documentacion Completa API + Visor + Embed + Turnero

## 1. Base URL y variables utiles

Base API local:

`http://localhost:8080/streaming/backend_api/public/index.php/api/v1`

Variables sugeridas para pruebas:

```bash
set BASE_API=http://localhost:8080/streaming/backend_api/public/index.php/api/v1
set TOKEN=PEGA_AQUI_EL_TOKEN
```

En Linux/macOS:

```bash
export BASE_API="http://localhost:8080/streaming/backend_api/public/index.php/api/v1"
export TOKEN="PEGA_AQUI_EL_TOKEN"
```

## 2. Autenticacion

### 2.1 Login API (usuarios_api)

- Metodo: `POST`
- Ruta: `/auth/login`
- Auth: publica
- Body JSON:
  - `username` (obligatorio)
  - `password` (obligatorio)

```bash
curl.exe -X POST "%BASE_API%/auth/login" -H "Content-Type: application/json" -d "{\"username\":\"admin\",\"password\":\"123456\"}"
```

Respuesta ok:

```json
{
  "ok": true,
  "token": "JWT",
  "user": {
    "id": 1,
    "username": "admin",
    "nombre_completo": "Administrador",
    "rol": "admin"
  }
}
```

### 2.2 Login personal (cedula + md5)

- Metodo: `POST`
- Ruta: `/auth/login-personal`
- Auth: publica
- Body JSON:
  - `cedula` (obligatorio)
  - `password` (obligatorio)

Valida contra:

- `esq_datos_personales.personal`
- `esq_usuarios.clave (activo = 'S')`
- compara `md5(password)` con `clave_crypt`

```bash
curl.exe -X POST "%BASE_API%/auth/login-personal" -H "Content-Type: application/json" -d "{\"cedula\":\"1102456789\",\"password\":\"123456\"}"
```

Respuesta credencial invalida:

```json
{ "error": "Credenciales Incorrectas" }
```

Respuesta ok:

```json
{
  "message": "Login successful",
  "token": "JWT",
  "foto": "data:image/jpeg;base64,..."
}
```

## 3. Pantallas (operacion)

### 3.1 Listar pantallas

- Metodo: `GET`
- Ruta: `/screens`
- Auth: `Bearer TOKEN`

```bash
curl.exe "%BASE_API%/screens" -H "Authorization: Bearer %TOKEN%"
```

### 3.2 Ver pantalla por codigo

- Metodo: `GET`
- Ruta: `/screens/{codigo}`
- Auth: `Bearer TOKEN`

```bash
curl.exe "%BASE_API%/screens/TRIAGE-01" -H "Authorization: Bearer %TOKEN%"
```

### 3.3 Heartbeat de pantalla

- Metodo: `POST`
- Ruta: `/screens/{codigo}/heartbeat`
- Auth: token de pantalla (si `pantallas.token_pantalla` esta configurado)
- Header opcional:
  - `X-Screen-Token: <token_pantalla>`
- Tambien soporta query param: `?token_pantalla=...`

```bash
curl.exe -X POST "%BASE_API%/screens/TRIAGE-01/heartbeat" -H "X-Screen-Token: TOKEN_PANTALLA"
```

## 4. Streaming (consumo del reproductor)

### 4.1 Config por codigo

- Metodo: `GET`
- Ruta: `/stream/config?codigo=TRIAGE-01`
- Auth: publica

```bash
curl.exe "%BASE_API%/stream/config?codigo=TRIAGE-01"
```

### 4.2 Playlist por pantalla

- Metodo: `GET`
- Ruta: `/stream/playlist?codigo=TRIAGE-01`
- Auth: publica

```bash
curl.exe "%BASE_API%/stream/playlist?codigo=TRIAGE-01"
```

### 4.3 Playlist por canal

- Metodo: `GET`
- Ruta: `/stream/playlist?canal=consulta-externa`
- Auth: publica

```bash
curl.exe "%BASE_API%/stream/playlist?canal=consulta-externa"
```

### 4.4 Listado de pantallas para selector

- Metodo: `GET`
- Ruta: `/stream/screens`
- Auth: publica
- Query params:
  - `solo_activas=1|0` (default `1`)
  - `area_codigo=TRIAGE` (opcional)

```bash
curl.exe "%BASE_API%/stream/screens?solo_activas=1"
curl.exe "%BASE_API%/stream/screens?solo_activas=1&area_codigo=TRIAGE"
```

## 5. Sincronizacion global

Todos requieren `Authorization: Bearer TOKEN`.

### 5.1 Ver estado sync actual

- Metodo: `GET`
- Ruta: `/sync`

```bash
curl.exe "%BASE_API%/sync" -H "Authorization: Bearer %TOKEN%"
```

### 5.2 Activar sync por un video

- Metodo: `POST`
- Ruta: `/sync/video`
- Body JSON:
  - `id_video` (obligatorio)
  - `volumen` (0..100, opcional)

```bash
curl.exe -X POST "%BASE_API%/sync/video" -H "Authorization: Bearer %TOKEN%" -H "Content-Type: application/json" -d "{\"id_video\":1,\"volumen\":60}"
```

### 5.3 Activar sync por playlist

- Metodo: `POST`
- Ruta: `/sync/playlist`
- Body JSON:
  - `volumen` (0..100, opcional)
  - `items` (obligatorio): array con `id_video` y `orden`

```bash
curl.exe -X POST "%BASE_API%/sync/playlist" -H "Authorization: Bearer %TOKEN%" -H "Content-Type: application/json" -d "{\"volumen\":55,\"items\":[{\"id_video\":1,\"orden\":1},{\"id_video\":2,\"orden\":2}]}"
```

### 5.4 Desactivar sync global

- Metodo: `POST`
- Ruta: `/sync/off`

```bash
curl.exe -X POST "%BASE_API%/sync/off" -H "Authorization: Bearer %TOKEN%"
```

## 6. Turnos y llamados (modelo general)

### 6.1 Crear llamado directo (estado llamado)

- Metodo: `POST`
- Ruta: `/calls`
- Auth: `Bearer TOKEN`
- Body JSON:
  - `turno_codigo` (obligatorio)
  - `area_codigo` (obligatorio)
  - `paciente_nombre`, `doctor_nombre`, `modulo_nombre`, `prioridad` (opcionales)

```bash
curl.exe -X POST "%BASE_API%/calls" -H "Authorization: Bearer %TOKEN%" -H "Content-Type: application/json" -d "{\"turno_codigo\":\"A-023\",\"area_codigo\":\"TRIAGE\",\"paciente_nombre\":\"Juan Perez\",\"doctor_nombre\":\"Dr Lopez\",\"modulo_nombre\":\"2\",\"prioridad\":\"normal\"}"
```

### 6.2 Registrar turno en espera

- Metodo: `POST`
- Ruta: `/turns/register`
- Auth: `Bearer TOKEN`

```bash
curl.exe -X POST "%BASE_API%/turns/register" -H "Authorization: Bearer %TOKEN%" -H "Content-Type: application/json" -d "{\"turno_codigo\":\"A-024\",\"area_codigo\":\"TRIAGE\",\"paciente_nombre\":\"Maria Diaz\",\"prioridad\":\"normal\"}"
```

### 6.3 Llamar turno por id_llamado

- Metodo: `POST`
- Ruta: `/turns/{id_llamado}/call`
- Auth: actualmente publica (en rutas el JWT esta comentado)
- Body opcional:
  - `doctor_nombre`
  - `modulo_nombre`

```bash
curl.exe -X POST "%BASE_API%/turns/6/call" -H "Content-Type: application/json" -d "{\"doctor_nombre\":\"Dr Ruiz\",\"modulo_nombre\":\"3\"}"
```

### 6.4 Cambiar estado de turno

- Metodo: `PATCH`
- Ruta: `/turns/{id_llamado}/status`
- Auth: `Bearer TOKEN`
- Body JSON:
  - `estado` obligatorio
  - permitidos: `en_espera`, `llamado`, `atendido`, `cancelado`, `ausente`

```bash
curl.exe -X PATCH "%BASE_API%/turns/6/status" -H "Authorization: Bearer %TOKEN%" -H "Content-Type: application/json" -d "{\"estado\":\"atendido\"}"
```

### 6.5 Listado por area (ultimos 50)

- Metodo: `GET`
- Ruta: `/calls/area/{area}`
- Auth: `Bearer TOKEN`

```bash
curl.exe "%BASE_API%/calls/area/TRIAGE" -H "Authorization: Bearer %TOKEN%"
```

### 6.6 Board por area (snapshot)

- Metodo: `GET`
- Ruta: `/turns/area/{area}/board`
- Auth: publica

```bash
curl.exe "%BASE_API%/turns/area/TRIAGE/board"
```

### 6.7 Stream SSE por area

- Metodo: `GET`
- Ruta: `/turns/area/{area}/stream`
- Auth: publica
- Query recomendada: `from_now=1` para no traer historico inicial

```bash
curl.exe "%BASE_API%/turns/area/TRIAGE/stream?from_now=1"
```

Notas SSE:

- Evento: `turno`
- Incluye:
  - `id_evento`
  - `accion` (`turn_registered`, `patient_call`, `patient_call_status`)
  - `payload`
  - `board` (snapshot actualizado)
- Soporta reanudacion por `Last-Event-ID`.

## 7. Turno diario emergencia (tabla turno_diario ET-###)

### 7.1 Crear turno diario emergencia

- Metodo: `POST`
- Ruta: `/turns/daily/emergency`
- Auth: publica
- Body JSON:
  - `cedula` obligatorio
  - `id_categoria_turno` default `12` (ET)
  - `id_grupo` opcional
  - `area_codigo` default `TRIAGE`
  - `paciente_nombre`, `doctor_nombre`, `modulo_nombre`, `prioridad` opcionales

Genera codigo con formato de 3 digitos:

- `ET-001`
- `ET-002`
- `ET-003`

```bash
curl.exe -X POST "%BASE_API%/turns/daily/emergency" -H "Content-Type: application/json" -d "{\"cedula\":\"1102456789\",\"id_categoria_turno\":12,\"id_grupo\":5,\"area_codigo\":\"TRIAGE\",\"paciente_nombre\":\"Juan Perez\",\"prioridad\":\"normal\"}"
```

Si el paciente tiene pendiente (`llamado = 'N'`) devuelve conflicto `409` con mensaje `TIENE UN TURNO PENDIENTE`.

### 7.2 Llamar turno diario por id_turno_diario

- Metodo: `POST`
- Ruta: `/turns/daily/emergency/{id_turno_diario}/call`
- Auth: publica

```bash
curl.exe -X POST "%BASE_API%/turns/daily/emergency/123/call" -H "Content-Type: application/json" -d "{\"doctor_nombre\":\"Dr Lopez\",\"modulo_nombre\":\"2\",\"area_codigo\":\"TRIAGE\"}"
```

### 7.3 Llamar turno diario por codigo ET-###

- Metodo: `POST`
- Ruta: `/turns/daily/emergency/code/{turno_codigo}/call`
- Auth: publica

```bash
curl.exe -X POST "%BASE_API%/turns/daily/emergency/code/ET-001/call" -H "Content-Type: application/json" -d "{\"doctor_nombre\":\"Dr Lopez\",\"modulo_nombre\":\"2\",\"area_codigo\":\"TRIAGE\"}"
```

## 8. Admin canales

Todos requieren `Authorization: Bearer TOKEN`.

### 8.1 Listar canales

```bash
curl.exe "%BASE_API%/admin/channels" -H "Authorization: Bearer %TOKEN%"
```

### 8.2 Crear canal

Body JSON:

- `nombre` obligatorio
- `slug` obligatorio
- `descripcion` opcional

```bash
curl.exe -X POST "%BASE_API%/admin/channels" -H "Authorization: Bearer %TOKEN%" -H "Content-Type: application/json" -d "{\"nombre\":\"Canal Consulta\",\"slug\":\"consulta-externa\",\"descripcion\":\"Canal principal\"}"
```

### 8.3 Cambiar estado de canal

Body JSON:

- `estado`: `0` o `1`

```bash
curl.exe -X PATCH "%BASE_API%/admin/channels/1/status" -H "Authorization: Bearer %TOKEN%" -H "Content-Type: application/json" -d "{\"estado\":1}"
```

## 9. Admin videos

Todos requieren `Authorization: Bearer TOKEN`.

### 9.1 Listar videos

```bash
curl.exe "%BASE_API%/admin/videos" -H "Authorization: Bearer %TOKEN%"
```

### 9.2 Subir video

- Metodo: `POST`
- Ruta: `/admin/videos/upload`
- Tipo: `multipart/form-data`
- Campos:
  - `titulo` (texto)
  - `video` (archivo)
- Restricciones: solo `mp4`, tamano maximo `50MB`

```bash
curl.exe -X POST "%BASE_API%/admin/videos/upload" -H "Authorization: Bearer %TOKEN%" -F "titulo=Video institucional" -F "video=@C:\ruta\video.mp4"
```

### 9.3 Cambiar estado de video

Body JSON:

- `estado`: `0` o `1`

```bash
curl.exe -X PATCH "%BASE_API%/admin/videos/1/status" -H "Authorization: Bearer %TOKEN%" -H "Content-Type: application/json" -d "{\"estado\":1}"
```

### 9.4 Eliminar video definitivamente

- Metodo: `DELETE`
- Ruta: `/admin/videos/{id}`
- Borra registro del video, quita referencias de programaciones y elimina archivo físico (si existe).

```bash
curl.exe -X DELETE "%BASE_API%/admin/videos/1" -H "Authorization: Bearer %TOKEN%"
```

## 10. Admin pantallas

Todos requieren `Authorization: Bearer TOKEN`.

### 10.1 Listar pantallas admin

```bash
curl.exe "%BASE_API%/admin/screens" -H "Authorization: Bearer %TOKEN%"
```

### 10.2 Ver pantalla admin por id

```bash
curl.exe "%BASE_API%/admin/screens/1" -H "Authorization: Bearer %TOKEN%"
```

### 10.3 Crear pantalla

Body JSON:

- `codigo` obligatorio
- `nombre` obligatorio
- `id_canal` obligatorio
- `ubicacion` opcional
- `volumen` opcional (0..100)

```bash
curl.exe -X POST "%BASE_API%/admin/screens" -H "Authorization: Bearer %TOKEN%" -H "Content-Type: application/json" -d "{\"codigo\":\"TRIAGE-01\",\"nombre\":\"Pantalla Triage\",\"ubicacion\":\"Sala espera\",\"id_canal\":1,\"volumen\":65}"
```

### 10.4 Actualizar pantalla

```bash
curl.exe -X PUT "%BASE_API%/admin/screens/1" -H "Authorization: Bearer %TOKEN%" -H "Content-Type: application/json" -d "{\"codigo\":\"TRIAGE-01\",\"nombre\":\"Pantalla Triage A\",\"ubicacion\":\"Sala espera\",\"id_canal\":1,\"volumen\":70}"
```

### 10.5 Cambiar estado pantalla

```bash
curl.exe -X PATCH "%BASE_API%/admin/screens/1/status" -H "Authorization: Bearer %TOKEN%" -H "Content-Type: application/json" -d "{\"estado\":1}"
```

### 10.6 Eliminar pantalla

```bash
curl.exe -X DELETE "%BASE_API%/admin/screens/1" -H "Authorization: Bearer %TOKEN%"
```

## 11. Admin programaciones

Todos requieren `Authorization: Bearer TOKEN`.

### 11.1 Listar programaciones

```bash
curl.exe "%BASE_API%/admin/schedules" -H "Authorization: Bearer %TOKEN%"
```

### 11.2 Ver programacion por id

```bash
curl.exe "%BASE_API%/admin/schedules/1" -H "Authorization: Bearer %TOKEN%"
```

### 11.3 Crear programacion

Body JSON:

- `id_canal` obligatorio
- `nombre` obligatorio
- `fecha_inicio` obligatorio (formato `YYYY-MM-DD HH:MM[:SS]` o `YYYY-MM-DDTHH:MM`)
- `fecha_fin` opcional
- `videos` obligatorio: arreglo ids
- `ordenes` opcional: objeto clave id_video -> orden

```bash
curl.exe -X POST "%BASE_API%/admin/schedules" -H "Authorization: Bearer %TOKEN%" -H "Content-Type: application/json" -d "{\"id_canal\":1,\"nombre\":\"Matutina\",\"fecha_inicio\":\"2026-04-01 08:00:00\",\"fecha_fin\":\"2026-04-01 18:00:00\",\"videos\":[1,2],\"ordenes\":{\"1\":1,\"2\":2}}"
```

### 11.4 Actualizar programacion

```bash
curl.exe -X PUT "%BASE_API%/admin/schedules/1" -H "Authorization: Bearer %TOKEN%" -H "Content-Type: application/json" -d "{\"id_canal\":1,\"nombre\":\"Matutina actualizada\",\"fecha_inicio\":\"2026-04-01 08:00:00\",\"fecha_fin\":\"2026-04-01 19:00:00\",\"videos\":[1,2,3],\"ordenes\":{\"1\":1,\"2\":2,\"3\":3}}"
```

### 11.5 Eliminar programacion

```bash
curl.exe -X DELETE "%BASE_API%/admin/schedules/1" -H "Authorization: Bearer %TOKEN%"
```

## 12. URLs de visor, embed y turnero

### 12.1 Visor principal

Archivo:

`/streaming/streams/index.php`

Query params:

- `codigo` recomendado
- `canal` alternativa
- `api_base` opcional para forzar backend

Ejemplos:

```text
http://localhost/streaming/streams/index.php?codigo=TRIAGE-01
http://localhost/streaming/streams/index.php?canal=consulta-externa
http://localhost/streaming/streams/index.php?codigo=TRIAGE-01&api_base=http://localhost:8080/streaming/backend_api/public/index.php/api/v1
```

### 12.2 Embed

Archivo:

`/streaming/streams/embed.php`

Query params:

- `codigo` o `canal`
- `overlay=0|1`
- `muted=0|1`
- `fit=contain|cover`
- `api_base` opcional

Ejemplos:

```text
http://localhost/streaming/streams/embed.php?codigo=TRIAGE-01&overlay=0&muted=0&fit=contain
http://localhost/streaming/streams/embed.php?canal=consulta-externa&overlay=1&muted=1&fit=cover
```

### 12.3 Turnero (video + panel + audio + voz + overlay)

Archivo:

`/streaming/streams/turnero.php`

Query params:

- `codigo` (pantalla del video)
- `area` (area de turnos a escuchar)
- `titulo` opcional
- `subtitulo` opcional

Ejemplo:

```text
http://localhost/streaming/streams/turnero.php?codigo=TRIAGE-01&area=TRIAGE
```

Comportamiento actual:

- La pantalla inicia sin historico viejo visible.
- Solo muestra turnos nuevos/cambios desde que se abre.
- Escucha SSE en `/turns/area/{area}/stream?from_now=1`.
- Fallback de polling cada 5 segundos.
- Cuando llega `patient_call`:
  - muestra overlay de llamado por 6 segundos,
  - pausa video,
  - reproduce timbre,
  - habla por voz el turno,
  - reanuda video.

## 13. Flujo recomendado de prueba (paso a paso)

1. Obtener token:

```bash
curl.exe -X POST "%BASE_API%/auth/login" -H "Content-Type: application/json" -d "{\"username\":\"admin\",\"password\":\"123456\"}"
```

2. Crear turno diario ET:

```bash
curl.exe -X POST "%BASE_API%/turns/daily/emergency" -H "Content-Type: application/json" -d "{\"cedula\":\"1102456789\",\"id_categoria_turno\":12,\"area_codigo\":\"TRIAGE\",\"paciente_nombre\":\"Paciente Demo\"}"
```

3. Llamar turno ET por codigo:

```bash
curl.exe -X POST "%BASE_API%/turns/daily/emergency/code/ET-001/call" -H "Content-Type: application/json" -d "{\"modulo_nombre\":\"2\",\"doctor_nombre\":\"Dr Demo\",\"area_codigo\":\"TRIAGE\"}"
```

4. Ver tablero:

```bash
curl.exe "%BASE_API%/turns/area/TRIAGE/board"
```

5. Abrir visor turnero:

```text
http://localhost/streaming/streams/turnero.php?codigo=TRIAGE-01&area=TRIAGE
```
