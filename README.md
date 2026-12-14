# IronTrack - Frontend

Aplicación web de IronTrack, un sistema de gestión de rutinas de gimnasio. Trabajo final de Plataformas de Desarrollo.

**Integrantes:** Marcos Benicio Mercante y Galo Rosselli

**Stack:** React 18, Vite, React Router, React Toastify.

Consume la API REST del backend: https://github.com/galo2552/irontrack-backend (hay que tenerlo corriendo para usar la app).

## Funcionalidades

- **Entrenador (`TRAINER`):** alta y baja de socios, catálogo de ejercicios, armado de rutinas por semana y día (con progresión automática), duplicado de días.
- **Socio (`MEMBER`):** ve su plan semanal, marca ejercicios completados y registra el peso real utilizado.
- Rutas protegidas por rol y cierre de sesión automático si el token vence.

## Requisitos

- Node.js 18 o superior
- Backend de IronTrack corriendo (por defecto en `http://localhost:5000`)

## Instalación y ejecución

```bash
# 1. Dependencias
npm install

# 2. Variables de entorno (en Windows: copy .env.example .env)
cp .env.example .env

# 3. Servidor de desarrollo
npm run dev
```

La app queda en `http://localhost:5173`.

## Variables de entorno

| Variable | Descripción | Valor por defecto |
|---|---|---|
| `VITE_API_URL` | URL base de la API | `http://localhost:5000/api` |

## Usuarios de prueba

(Se crean con `npm run seed` en el backend.)

| Rol | Usuario | Clave |
|---|---|---|
| Entrenador | `admin` | `123` |
| Socio | `socio` | `123` |

## Scripts

- `npm run dev`: servidor de desarrollo
- `npm run build`: build de producción
- `npm run lint`: ESLint