# Plataforma de Eventos e Inscripciones

API REST para la Plataforma de Eventos e Inscripciones. Incluye registro seguro de usuarios y autenticacion mediante JWT almacenado en una cookie HTTP Only.

## Tecnologias

- Node.js con modulos ES (ESM)
- Express 5
- Mongoose
- bcrypt
- dotenv
- jsonwebtoken
- cookie-parser

## Instalacion

Requiere Node.js 20 o superior y npm.

```bash
npm install
```

## Variables de entorno

Copiar `.env.example` como `.env` y ajustar los valores locales:

```bash
cp .env.example .env
```

En Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Variables disponibles:

| Variable | Descripcion | Valor de ejemplo |
| --- | --- | --- |
| `PORT` | Puerto HTTP | `3000` |
| `NODE_ENV` | Entorno de ejecucion | `development` |
| `MONGO_URL` | URL de conexion para MongoDB | `mongodb://127.0.0.1:27017/plataforma_eventos` |
| `JWT_SECRET` | Secreto usado para firmar y verificar JWT | `reemplazar_por_un_secreto_local` |
| `JWT_EXPIRES_IN` | Duracion del JWT | `1h` |

El servidor se conecta a MongoDB antes de empezar a escuchar peticiones y exige `JWT_SECRET` al iniciar.

## Ejecucion

```bash
npm run dev
```

Para iniciar en modo normal:

```bash
npm start
```

El servidor usa el puerto de `PORT` o `3000` si no se define.

## Estructura

```text
src/
  app.js
  server.js
  config/
  routes/
  controllers/
  services/
  repositories/
  dao/
  models/
  middlewares/
  utils/
```

`app.js` configura Express y monta las rutas; `server.js` inicia el listener. El registro sigue el flujo ruta → controller → service → repository → DAO → modelo. El helper reutilizable de bcrypt esta en `src/utils/hash.js`.

## Rutas disponibles

| Metodo | Ruta | Descripcion | Ejemplo |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Comprueba el estado del servidor | `{"status":"ok","message":"Servidor activo"}` |
| `GET` | `/api/events` | Lista los eventos | `{"status":"success","payload":[]}` |
| `GET` | `/api/sessions` | Estado inicial de sesiones | `{"status":"success","payload":[]}` |
| `POST` | `/api/sessions/register` | Registra un usuario | Request: `{"first_name":"Ana","last_name":"Perez","email":"Ana@Mail.com","password":"Secreta123"}` |
| `POST` | `/api/sessions/login` | Inicia sesion y crea la cookie JWT | Request: `{"email":"ana@mail.com","password":"Secreta123"}` |
| `GET` | `/api/sessions/current` | Devuelve el usuario autenticado | Requiere la cookie `currentUser` |
| `POST` | `/api/sessions/logout` | Elimina la cookie de autenticacion | Sin body |

### Registro de usuarios

Enviar un JSON con `first_name`, `last_name`, `email` y `password`. Los nombres y el email se limpian de espacios; el email se convierte a minusculas. La contraseña debe tener al menos 8 caracteres (y no superar 72 bytes, limite de bcrypt) y se guarda hasheada. El registro publico siempre asigna el rol `user`, aunque se envie otro rol en el body.

Ejemplo con `curl`:

```bash
curl -X POST http://localhost:3000/api/sessions/register \
  -H "Content-Type: application/json" \
  -d "{\"first_name\":\"Ana\",\"last_name\":\"Perez\",\"email\":\"Ana@Mail.com \",\"password\":\"Secreta123\"}"
```

En Windows PowerShell:

```powershell
$body = @{
  first_name = "Ana"
  last_name = "Perez"
  email = "Ana@Mail.com "
  password = "Secreta123"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3000/api/sessions/register" -Method Post -ContentType "application/json" -Body $body
```

Respuesta exitosa (`201`), sin contraseña:

```json
{
  "status": "success",
  "payload": {
    "id": "665f2a...",
    "first_name": "Ana",
    "last_name": "Perez",
    "email": "ana@mail.com",
    "role": "user"
  }
}
```

Campos faltantes, email inválido o contraseña demasiado corta devuelven `400`. Un email ya registrado devuelve `409`.

### Inicio de sesion

Enviar `email` y `password`. El email se normaliza y la contraseña se compara con bcrypt. Ante cualquier credencial incorrecta la API responde `401` con el mismo mensaje generico.

```bash
curl -c cookies.txt -X POST http://localhost:3000/api/sessions/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"ana@mail.com\",\"password\":\"Secreta123\"}"
```

Respuesta exitosa (`200`):

```json
{ "status": "success", "message": "Login correcto" }
```

La respuesta establece `currentUser` como cookie HTTP Only, `SameSite=Lax`, `Max-Age=3600000` y `Secure` cuando `NODE_ENV=production`.

Respuesta con credenciales invalidas (`401`):

```json
{ "status": "error", "message": "Credenciales inválidas" }
```

### Usuario actual

Enviar la cookie `currentUser` almacenada por el login:

```bash
curl -b cookies.txt http://localhost:3000/api/sessions/current
```

Respuesta exitosa (`200`), sin contraseña:

```json
{
  "status": "success",
  "payload": {
    "id": "665f2a...",
    "email": "ana@mail.com",
    "role": "user"
  }
}
```

Sin cookie, con una cookie invalida o con un token expirado:

```json
{ "status": "error", "message": "No autenticado" }
```

### Cierre de sesion

```bash
curl -b cookies.txt -c cookies.txt -X POST http://localhost:3000/api/sessions/logout
```

Respuesta (`200`):

```json
{ "status": "success", "message": "Sesión cerrada" }
```

Ejecutar las pruebas unitarias:

```bash
npm test
```

Ejemplo de salud:

```json
{ "status": "ok", "message": "Servidor activo" }
```

Ejemplo de eventos:

```json
{ "status": "success", "payload": [] }
```