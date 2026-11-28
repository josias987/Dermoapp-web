-- DermoApp web pública: contenido editable, acceso de administración y archivos.
-- Ejecutar una sola vez en Supabase SQL Editor.

create table if not exists public.site_admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.site_content (
  content_key text primary key,
  content_value text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.site_admins enable row level security;
alter table public.site_content enable row level security;

grant select on table public.site_admins to authenticated;
grant select on table public.site_content to anon, authenticated;
grant insert, update on table public.site_content to authenticated;

drop policy if exists "site admins can read own membership" on public.site_admins;
create policy "site admins can read own membership"
  on public.site_admins for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "site content is public to read" on public.site_content;
create policy "site content is public to read"
  on public.site_content for select to anon, authenticated
  using (true);

drop policy if exists "site admins can insert content" on public.site_content;
create policy "site admins can insert content"
  on public.site_content for insert to authenticated
  with check (exists (
    select 1 from public.site_admins a where a.user_id = (select auth.uid())
  ));

drop policy if exists "site admins can update content" on public.site_content;
create policy "site admins can update content"
  on public.site_content for update to authenticated
  using (exists (
    select 1 from public.site_admins a where a.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.site_admins a where a.user_id = (select auth.uid())
  ));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'site-media',
  'site-media',
  true,
  52428800,
  array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm']::text[]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "site media is public to read" on storage.objects;
create policy "site media is public to read"
  on storage.objects for select to public
  using (bucket_id = 'site-media');

drop policy if exists "site admins can upload media" on storage.objects;
create policy "site admins can upload media"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'site-media'
    and exists (select 1 from public.site_admins a where a.user_id = (select auth.uid()))
  );

drop policy if exists "site admins can update media" on storage.objects;
create policy "site admins can update media"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'site-media'
    and exists (select 1 from public.site_admins a where a.user_id = (select auth.uid()))
  )
  with check (
    bucket_id = 'site-media'
    and exists (select 1 from public.site_admins a where a.user_id = (select auth.uid()))
  );

drop policy if exists "site admins can delete media" on storage.objects;
create policy "site admins can delete media"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'site-media'
    and exists (select 1 from public.site_admins a where a.user_id = (select auth.uid()))
  );
