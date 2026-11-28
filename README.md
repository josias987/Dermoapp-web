# DermoApp · Sitio informativo

Landing page académica creada con React y Vite. La web pública y el panel `/login` usan GitHub Pages para servir el frontend, Supabase Auth para el acceso del administrador, PostgreSQL para textos y Supabase Storage para imágenes y el video. Se recomienda mantener el proyecto Supabase de la web separado del que usa la app Android.

## Rutas

- `/` — presentación pública del proyecto.
- `/galeria` — pantallas del prototipo; la ampliación se muestra dentro de la página.
- `/login` — acceso privado del administrador, sin enlace en la portada.
- `/admin` — edición de textos, capturas y videos de usuario y administración.

## Publicar con GitHub Pages y Supabase

### 1. Preparar Supabase

Conviene crear un proyecto Supabase separado para el contenido de esta web; así no se mezclan con la base operativa de la app Android.

1. En Supabase, crea un proyecto y abre **SQL Editor**.
2. Ejecuta [`supabase/schema.sql`](supabase/schema.sql). Crea las tablas con RLS, sus políticas y el bucket público `site-media` para archivos que el sitio debe mostrar.
3. En **Authentication → Users**, crea el usuario administrador con correo y contraseña. No habilites el registro público para visitantes.
4. En [`supabase/admin-setup.sql`](supabase/admin-setup.sql), reemplaza `reemplaza-por-tu-correo@gmail.com` por el correo creado y ejecuta la consulta. Solo las cuentas incluidas en `site_admins` pueden guardar contenido o subir archivos.
5. En la configuración de URLs de Auth, usa como URL del sitio `https://josias987.github.io/Dermoapp-web/` y agrega esa misma dirección a las URLs de redirección permitidas.
6. Copia el **Project URL** y la clave **Publishable** (o la clave heredada `anon`) desde la configuración de API del proyecto.

La clave Publishable/anon se incluye en el frontend y por eso es pública. Los permisos dependen de RLS. **Nunca pongas `service_role`, una clave secreta ni la contraseña de la base de datos en React, en GitHub Pages o en variables `VITE_`.** El bucket `site-media` es público para lectura porque las imágenes y el video forman parte de la web; solo administradores pueden subir, cambiar o borrar archivos.

### 2. Configurar GitHub

En `josias987/Dermoapp-web`, abre **Settings → Secrets and variables → Actions → Variables** y crea:

| Variable | Valor |
| --- | --- |
| `VITE_SUPABASE_URL` | Project URL de Supabase |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Clave Publishable o `anon` del proyecto |

No hace falta configurar `VITE_BASE_PATH` para el dominio de GitHub Pages. Si más adelante se conecta un dominio propio, se puede crear esa variable con `/`.

Luego abre **Settings → Pages** y selecciona **GitHub Actions** como fuente de publicación. El workflow [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) compila el frontend en cada push a `main` y lo publica. La dirección del proyecto será:

**https://josias987.github.io/Dermoapp-web/**

Las rutas internas y el acceso directo a `/galeria`, `/login` y `/admin` están preparados para GitHub Pages.

### 3. Iniciar en local

1. Copia `frontend/.env.example` a `frontend/.env` y coloca el Project URL y la clave Publishable de Supabase.
2. En una terminal, ejecuta:

   ```powershell
   cd frontend
   npm ci
   npm run dev
   ```

Para validar la compilación de producción localmente:

```powershell
cd frontend
npm run build
```

## Panel y archivos

El panel obtiene sus campos predeterminados del esquema incluido en `frontend/src/content/schema.json`. Los cambios de texto se guardan en `public.site_content`; los archivos se suben al bucket `site-media` y sus URL públicas se guardan como contenido.

- Imágenes: JPG, PNG o WebP, máximo 8 MB cada una.
- Videos de demostración: un archivo para el flujo del usuario y otro para el administrador; MP4 o WebM, máximo 50 MB cada uno.
- Acceso administrador: usuario creado manualmente en Supabase Auth y autorizado en `public.site_admins`.

Recomendación para los videos: exportarlos en MP4/H.264 y comprimirlos para mantener cada archivo por debajo del límite y facilitar la reproducción.

## Estructura

- `frontend/` — React, Vite, rutas, plantillas y estilos.
- `frontend/src/auth/` — sesión de Supabase Auth y comprobación de membresía administradora.
- `frontend/src/content/schema.json` — textos base y campos editables del sitio.
- `supabase/schema.sql` — tablas, políticas RLS y bucket de Storage.
- `supabase/admin-setup.sql` — autorización de una cuenta administradora existente.
- `backend/` y `docker-compose.yml` — implementación local anterior con NestJS/MySQL, conservada para referencia/desarrollo; GitHub Pages no ejecuta ni publica esos servicios.
- `legacy/` — versión PHP anterior conservada como referencia.

## Seguridad

Las tablas tienen RLS habilitado. El contenido solo se puede modificar con una sesión Auth cuya cuenta esté en `site_admins`; no existe registro público para el panel. La clave de servicio queda fuera del frontend y no se necesita para desplegar. Las URL del bucket son públicas, así que carga únicamente material aprobado para publicación.
