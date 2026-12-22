# Plataforma de Eventos e Inscripciones

API REST para la Plataforma de Eventos e Inscripciones. Incluye registro seguro de usuarios y deja preparadas las rutas para las siguientes etapas de autenticacion y gestion de eventos.

## Tecnologias

- Node.js con modulos ES (ESM)
- Express 5
- Mongoose
- bcrypt
- dotenv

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
| `JWT_SECRET` | Secreto reservado para futuras funciones JWT | `reemplazar_por_un_secreto_local` |

El servidor se conecta a MongoDB antes de empezar a escuchar peticiones. `JWT_SECRET` queda reservado para futuras funciones.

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

| Metodo | Ruta | Respuesta inicial |
| --- | --- | --- |
| `GET` | `/api/health` | Estado del servidor |
| `GET` | `/api/events` | Lista vacia de eventos |
| `GET` | `/api/sessions` | Lista vacia; sin autenticacion implementada |
| `POST` | `/api/sessions/register` | Registra un usuario |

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