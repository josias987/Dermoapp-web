# DermoApp · Sitio informativo

Sitio informativo hecho con React y Vite, API con NestJS y base de datos MySQL en Docker. La página conserva las secciones, capturas y galería ya preparadas; el panel privado permite editar textos, actualizar las imágenes desde la sección Galería y subir el video desde el equipo. La aplicación Android mantiene su backend actual en Supabase.

## Rutas

- `/` — portada pública.
- `/galeria` — capturas con descripción; al ampliar se abre una ventana dentro de la página.
- `/login` — acceso del administrador, sin botón en la portada.
- `/admin` — edición de textos, imágenes y video después de iniciar sesión.

## Iniciar el proyecto

Requisitos: Docker Desktop con Docker Compose y Node.js solo si se desea ejecutar Vite o NestJS fuera de Docker. No se necesita MySQL Workbench: Compose crea y ejecuta la base MySQL en su propio contenedor.

1. Copia `.env.example` como `.env` y cambia `ADMIN_PASSWORD` por una contraseña larga propia antes del primer inicio. El archivo `.env` no se publica en Git.
2. Desde esta carpeta ejecuta `docker compose up --build -d`.
3. Abre `http://localhost:4173`; el panel está en `http://localhost:4173/login`.
4. Usa el correo y la contraseña configurados como `ADMIN_EMAIL` y `ADMIN_PASSWORD` en `.env`.

Compose publica la web en el puerto `4173`, el API en `3001` y MySQL en `3307` (solo accesible desde esta computadora). El MySQL que ya escucha en `3306` queda sin cambios. Para detener la aplicación ejecuta `docker compose down`; los datos quedan en el volumen `dermoapp_mysql_data`. No uses `docker compose down -v` si quieres conservarlos.

## Desarrollo sin contenedor para web/API

La base debe seguir arriba con Docker. En dos terminales, ejecuta `npm install` dentro de `backend` y luego `npm run start:dev`; en `frontend`, ejecuta `npm install` y `npm run dev`. Vite muestra la URL local y redirige las llamadas `/api` a `localhost:3001`.

## Contenido administrable

El esquema del editor está en `backend/src/content/content-schema.ts`. Los textos se guardan en `site_content`; las imágenes y el video se guardan como archivos en `backend/uploads` y MySQL conserva su ruta. Las capturas originales de portada/galería están en `frontend/public/assets`. Desde el panel, las capturas se cambian dentro de Galería y el video se carga como MP4 o WebM de hasta 100 MB. Los archivos cargados persisten al reiniciar Docker mediante la carpeta montada `backend/uploads`.

## Estructura

- `frontend/` — React, Vite, rutas y estilos de la web.
- `backend/` — NestJS, autenticación de administrador, API de contenido y esquema de MySQL.
- `backend/mysql/init/` — creación inicial de las tablas.
- `docker-compose.yml` — servicios de web, API y MySQL.
- `legacy/` — versión PHP anterior conservada como referencia, fuera del flujo actual.

Las contraseñas se almacenan con hash bcrypt; la sesión de administración usa cookie HTTP-only, vencimiento y protección CSRF. El primer administrador se crea desde las variables privadas del archivo `.env` cuando la tabla está vacía. Las imágenes aceptadas son JPG, PNG o WebP, máximo 8 MB; los videos aceptados son MP4 o WebM, máximo 100 MB.

## Publicación

Este Compose es para desarrollo local. Para publicarlo hace falta un servidor que admita contenedores o desplegar por separado React, NestJS y MySQL en servicios compatibles, además de configurar HTTPS y variables secretas de producción. No subas `.env`, credenciales, `node_modules`, ni `backend/uploads` a un repositorio público.
