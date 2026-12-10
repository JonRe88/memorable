# Backend de Momentia

El backend usa FastAPI, PostgreSQL administrado en Supabase y Cloudflare R2 para fotos y audio.

## Preparar Supabase PostgreSQL

1. Crea un proyecto en Supabase.
2. En el botón **Connect** del proyecto, copia **Session pooler** (puerto 5432) y configura el valor en `DATABASE_URL`. Usa el formato `postgresql+asyncpg://.../postgres?ssl=require`; conserva el host y usuario que Supabase proporciona y sustituye `[YOUR-PASSWORD]` por la contraseña de la base de datos. No compartas la cadena porque contiene esa contraseña.
3. En el SQL Editor ejecuta `backend/schema.sql`.

La API usa estas tablas y no las crea automáticamente. La autenticación de Momentia es propia y la conexión PostgreSQL solo se usa desde FastAPI. No publiques la contraseña de la base de datos en el frontend.

## Variables de entorno

Copia `backend/.env.example` a `backend/.env` y configura `DATABASE_URL`, `JWT_SECRET` (mínimo 32 caracteres), credenciales de Cloudflare R2 y Mercado Pago. En producción, guarda estas variables como secretos del hosting de la API.

## Desplegar en Render

El archivo `render.yaml` configura la API como un servicio web gratuito. En Render, crea un **Blueprint** desde el repositorio `JonRe88/momentia`; Render leerá el archivo y solicitará las variables marcadas como privadas. `JWT_SECRET` se genera automáticamente.

En el primer despliegue, usa la URL HTTPS del frontend en `PUBLIC_APP_URL` y `CORS_ORIGINS`. Cuando Render asigne la URL a la API, configúrala en `PUBLIC_API_URL` como la URL base, sin `/api`; el webhook de Mercado Pago será `https://TU_API/api/mp/webhook`. El frontend también requiere `REACT_APP_BACKEND_URL` en Vercel con esa URL base de la API.

No uses claves previamente expuestas: genera claves nuevas para Supabase y R2, y guarda las credenciales de prueba de Mercado Pago directamente en Render. No las compartas por chat.

## Desarrollo local

```sh
python3 -m venv .venv
.venv/bin/pip install -r backend/requirements.txt
.venv/bin/uvicorn server:app --reload --app-dir backend
```

En otra terminal, inicia el frontend desde `frontend/` con `npm start` y configura `REACT_APP_BACKEND_URL` con la URL de FastAPI.

## Cloudflare R2

Configura `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` y `R2_BUCKET_NAME`. El token R2 debe tener permiso Object Read & Write para el bucket. Las subidas y lecturas pasan por `/api/uploads` y `/api/files/{id}`; los audios conservan soporte HTTP Range.

## Mercado Pago

El checkout usa Checkout Pro; no captura números de tarjeta en Momentia. Configura `MP_ACCESS_TOKEN`, `MP_WEBHOOK_SECRET`, `PUBLIC_APP_URL`, `PUBLIC_API_URL` y `CORS_ORIGINS`. `PUBLIC_APP_URL` y `PUBLIC_API_URL` deben usar HTTPS; el webhook es `PUBLIC_API_URL/api/mp/webhook`. En Mercado Pago, configura una notificación de tipo **Pagos** a esa URL y copia la clave secreta de firma en `MP_WEBHOOK_SECRET`. El backend valida la firma, consulta directamente el pago y solo publica al validar estado aprobado, importe y moneda. Sin la clave de firma, el webhook responde 401; la verificación al regresar del checkout sigue disponible.

## Datos existentes

La carpeta del proyecto no contiene credenciales ni un volcado de la base de datos anterior, por lo que los datos remotos no se migran automáticamente. Exporta e importa cualquier respaldo disponible antes de cambiar la configuración de producción.
