# Plataforma de Eventos e Inscripciones

API REST inicial para gestionar eventos y futuras inscripciones. Esta primera etapa deja lista la arquitectura por capas; la autenticacion, autorizacion y persistencia de eventos se incorporaran en entregas posteriores.

## Tecnologias

- Node.js con modulos ES (ESM)
- Express 5
- Mongoose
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

La aplicacion aun no abre una conexion a MongoDB ni usa JWT en esta etapa.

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

`app.js` configura Express y monta las rutas; `server.js` inicia el listener. Las carpetas de servicios, repositorios, DAO y utilidades quedan preparadas para las siguientes etapas.

## Rutas disponibles

| Metodo | Ruta | Respuesta inicial |
| --- | --- | --- |
| `GET` | `/api/health` | Estado del servidor |
| `GET` | `/api/events` | Lista vacia de eventos |
| `GET` | `/api/sessions` | Lista vacia; sin autenticacion implementada |

Ejemplo de salud:

```json
{ "status": "ok", "message": "Servidor activo" }
```

Ejemplo de eventos:

```json
{ "status": "success", "payload": [] }
```