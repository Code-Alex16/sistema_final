# Documentacion API, Visor y Embed

## 1) Base URL

Base API:

`http://localhost:8080/streaming/backend_api/public/index.php/api/v1`

Si tu servidor usa otro host/puerto, reemplaza `localhost:8080`.

---

## 2) Endpoints de turnos (flujo emergencia ET-###)

### 2.1 Crear turno diario de emergencia (tabla `turno_diario`)

- Metodo: `POST`
- URL: `/turns/daily/emergency`
- Descripcion:
  - Crea un registro en `esq_notificaciones.turno_diario`
  - Genera codigo como `ET-001`, `ET-002`, ...
  - Crea/actualiza espejo en `llamados_pacientes` para el visor
  - Emite evento para stream en vivo

Ejemplo:

```bash
curl.exe -X POST "http://localhost:8080/streaming/backend_api/public/index.php/api/v1/turns/daily/emergency" ^
  -H "Content-Type: application/json" ^
  -d "{\"cedula\":\"1102456789\",\"id_categoria_turno\":12,\"id_grupo\":5,\"paciente_nombre\":\"Juan Perez\",\"area_codigo\":\"TRIAGE\",\"prioridad\":\"normal\"}"
```

Campos utiles:

- `cedula` (obligatorio)
- `id_categoria_turno` (para ET usar `12`)
- `id_grupo` (opcional si categoria ya tiene grupo)
- `paciente_nombre`, `doctor_nombre`, `modulo_nombre`
- `area_codigo` (ejemplo `TRIAGE`)
- `prioridad` (ejemplo `normal`, `amarillo`, `urgente`)

---

### 2.2 Llamar turno diario por ID

- Metodo: `POST`
- URL: `/turns/daily/emergency/{id_turno_diario}/call`
- Descripcion:
  - Marca `turno_diario.llamado='S'` y `fecha_llamado=NOW()`
  - Emite evento `patient_call` para que el turnero muestre y anuncie

Ejemplo:

```bash
curl.exe -X POST "http://localhost:8080/streaming/backend_api/public/index.php/api/v1/turns/daily/emergency/123/call" ^
  -H "Content-Type: application/json" ^
  -d "{\"doctor_nombre\":\"Dr. Lopez\",\"modulo_nombre\":\"2\",\"area_codigo\":\"TRIAGE\"}"
```

---

### 2.3 Llamar turno diario por codigo (ET-001)

- Metodo: `POST`
- URL: `/turns/daily/emergency/code/{turno_codigo}/call`

Ejemplo:

```bash
curl.exe -X POST "http://localhost:8080/streaming/backend_api/public/index.php/api/v1/turns/daily/emergency/code/ET-001/call" ^
  -H "Content-Type: application/json" ^
  -d "{\"doctor_nombre\":\"Dr. Lopez\",\"modulo_nombre\":\"2\",\"area_codigo\":\"TRIAGE\"}"
```

---

### 2.4 Tablero y stream de turnos por area

#### Board (snapshot)

- Metodo: `GET`
- URL: `/turns/area/{areaCodigo}/board`

Ejemplo:

```bash
curl.exe "http://localhost:8080/streaming/backend_api/public/index.php/api/v1/turns/area/TRIAGE/board"
```

#### Stream (SSE en vivo)

- Metodo: `GET`
- URL: `/turns/area/{areaCodigo}/stream?from_now=1`
- `from_now=1` evita replay historico al conectar

Ejemplo:

```bash
curl.exe "http://localhost:8080/streaming/backend_api/public/index.php/api/v1/turns/area/TRIAGE/stream?from_now=1"
```

---

## 3) Endpoints de streaming (video)

### 3.1 Config de pantalla

```bash
curl.exe "http://localhost:8080/streaming/backend_api/public/index.php/api/v1/stream/config?codigo=TRIAGE-01"
```

### 3.2 Playlist por pantalla/canal

```bash
curl.exe "http://localhost:8080/streaming/backend_api/public/index.php/api/v1/stream/playlist?codigo=TRIAGE-01"
```

```bash
curl.exe "http://localhost:8080/streaming/backend_api/public/index.php/api/v1/stream/playlist?canal=consulta-externa"
```

### 3.3 Listado de pantallas para selector

```bash
curl.exe "http://localhost:8080/streaming/backend_api/public/index.php/api/v1/stream/screens?solo_activas=1"
```

---

## 4) Visor, Embed y Turnero (URLs de uso)

## 4.1 Visor principal

Archivo: `streams/index.php`

Parametros:

- `codigo`: codigo de pantalla (recomendado)
- `canal`: canal manual (alternativa)
- `api_base`: opcional para forzar base API

Ejemplos:

```text
http://localhost/streaming/streams/index.php?codigo=TRIAGE-01
```

```text
http://localhost/streaming/streams/index.php?canal=consulta-externa
```

```text
http://localhost/streaming/streams/index.php?codigo=TRIAGE-01&api_base=http://localhost:8080/streaming/backend_api/public/index.php/api/v1
```

---

## 4.2 Embed

Archivo: `streams/embed.php`

Parametros:

- `codigo` o `canal`
- `overlay=0|1`
- `muted=0|1`
- `fit=contain|cover`
- `api_base` (opcional)

Ejemplos:

```text
http://localhost/streaming/streams/embed.php?codigo=TRIAGE-01&overlay=0&muted=0&fit=contain
```

```text
http://localhost/streaming/streams/embed.php?canal=consulta-externa&overlay=1&muted=1&fit=cover
```

---

## 4.3 Turnero + video

Archivo: `streams/turnero.php`

Parametros:

- `codigo`: codigo de pantalla del video
- `area`: area de turnos a escuchar (ej: `TRIAGE`)
- `titulo` y `subtitulo` opcionales

Ejemplo:

```text
http://localhost/streaming/streams/turnero.php?codigo=TRIAGE-01&area=TRIAGE
```

Comportamiento actual del turnero:

- Arranca vacio (sin historico viejo)
- Muestra solo turnos nuevos/cambios despues de abrir la pagina
- Al `patient_call` muestra overlay 6 segundos
- Timbre + voz + pausa/reanuda video

---

## 5) Flujo recomendado (operacion)

1. Abrir turnero:

```text
http://localhost/streaming/streams/turnero.php?codigo=TRIAGE-01&area=TRIAGE
```

2. Crear turno ET:

`POST /turns/daily/emergency`

3. Llamar turno ET por codigo:

`POST /turns/daily/emergency/code/ET-001/call`

4. Verificar snapshot:

`GET /turns/area/TRIAGE/board`

