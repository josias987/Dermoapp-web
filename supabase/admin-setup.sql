-- 1) Crea primero el usuario desde Supabase Dashboard > Authentication > Users.
-- 2) Cambia el correo de ejemplo por el correo del administrador.
-- 3) Ejecuta este archivo después de schema.sql.
insert into public.site_admins (user_id)
select id
from auth.users
where lower(email) = lower('reemplaza-por-tu-correo@gmail.com')
on conflict (user_id) do nothing;

-- Comprueba el registro agregado.
select a.user_id, u.email, a.created_at
from public.site_admins a
join auth.users u on u.id = a.user_id;
