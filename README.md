# TODO: Pasar JWT a cookies httpOnly (Next.js + Django)

Estado actual:
- Django emite JWT (`/api/v1/auth/token/`, `/api/v1/auth/token/refresh/`)
- Endpoint protegido `GET /api/v1/me/` funciona
- Proxy de Next hacia Django funciona, pero hoy se usaron tokens manualmente (header Authorization)

## Objetivo
Mover el manejo de JWT a **cookies httpOnly** (sin `localStorage`) y que Next haga de “BFF”:
- Login → guarda `access_token` y `refresh_token` en cookies httpOnly
- Requests a `/api/v1/*` → Next lee cookies, inyecta `Authorization: Bearer <access>` hacia Django
- Si `access` expira → Next usa `refresh_token` para refrescar, actualiza cookie y reintenta

---

## TODO Backend (Django)
- [ ] Mantener endpoints:
  - [ ] `POST /api/v1/auth/token/`
  - [ ] `POST /api/v1/auth/token/refresh/`
  - [ ] `GET /api/v1/me/` (protegido)
- [ ] (Opcional) Ajustar tiempos en `SIMPLE_JWT` (settings.py):
  - [ ] `ACCESS_TOKEN_LIFETIME`
  - [ ] `REFRESH_TOKEN_LIFETIME`

---

## TODO Frontend (Next.js)

### 1) Variables de entorno
- [ ] Usar `DJANGO_BASE_URL` (ya existe en `.env.local`)
  - Ejemplo: `DJANGO_BASE_URL=http://127.0.0.1:8000`
- [ ] Reiniciar `npm run dev` tras cambios de env

### 2) Endpoints Next (Route Handlers) para auth (cookies httpOnly)
- [ ] Crear `POST /api/auth/login`
  - [ ] Llama a `${DJANGO_BASE_URL}/api/v1/auth/token/`
  - [ ] Set cookies httpOnly:
    - [ ] `access_token`
    - [ ] `refresh_token`
  - [ ] `secure: process.env.NODE_ENV === "production"`
  - [ ] `sameSite: "lax"`, `path: "/"`
- [ ] Crear `POST /api/auth/logout`
  - [ ] Borrar cookies (`maxAge: 0`)

### 3) Proxy “pro” para `/api/v1/*` con refresh automático
- [ ] Modificar o crear handler:
  - [ ] `frontend/app/api/v1/[...path]/route.ts` (preferido)
- [ ] Comportamiento:
  - [ ] Leer cookies `access_token` / `refresh_token`
  - [ ] Forward a `${DJANGO_BASE_URL}/api/v1/<path>` con:
    - [ ] header `Authorization: Bearer <access_token>`
  - [ ] Si respuesta es `401 token_not_valid`:
    - [ ] llamar a `${DJANGO_BASE_URL}/api/v1/auth/token/refresh/` con el refresh token
    - [ ] si ok, actualizar cookie `access_token`
    - [ ] reintentar request original
    - [ ] si falla refresh, limpiar cookies y devolver 401

### 4) UI
- [ ] Actualizar `/login` para usar `/api/auth/login` (no Django directo)
- [ ] Crear botón de logout que llame a `/api/auth/logout`
- [ ] Actualizar llamadas del frontend a usar rutas sin slash final si hay redirects:
  - [ ] `/api/v1/me` en lugar de `/api/v1/me/`

---

## Pruebas (manual)
- [ ] Login:
  - [ ] `POST http://127.0.0.1:3000/api/auth/login` con `{username,password}` → `200` y cookies seteadas
- [ ] Endpoint protegido:
  - [ ] `GET http://127.0.0.1:3000/api/v1/me` → `200` (sin enviar Authorization manual)
- [ ] Expiración de access:
  - [ ] Forzar expiración (o bajar lifetime) y verificar:
    - [ ] Next refresca automáticamente y la llamada a `/me` sigue respondiendo `200`

---

## Notas de seguridad
- [ ] No guardar tokens en `localStorage`
- [ ] No loguear tokens en consola/terminal
- [ ] En producción usar HTTPS (`secure: true`) y revisar `sameSite` según necesidad
