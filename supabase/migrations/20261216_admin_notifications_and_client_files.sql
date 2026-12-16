-- ============================================================
-- The Smart Way — notifications admin + fichiers partagés
-- À exécuter une fois dans Supabase → SQL Editor
-- ============================================================

-- Helper : l'utilisateur connecté est-il admin ? (security definer = évite
-- les boucles de RLS quand on lit public.users depuis une policy)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.users u
    where u.id = auth.uid() and u.role = 'admin'
  );
$$;

grant execute on function public.is_admin() to authenticated;

-- ── 1. Notifications admin ──────────────────────────────────
create table if not exists public.admin_notifications (
  id          uuid primary key default gen_random_uuid(),
  type        text not null,            -- candidature | schedule_override | message | purchase
  title       text not null,
  body        text,
  link        text,                     -- ex: /admin/clients?id=...
  read_at     timestamptz,
  created_at  timestamptz not null default now()
);

create index if not exists admin_notifications_created_idx
  on public.admin_notifications (created_at desc);

alter table public.admin_notifications enable row level security;

-- Pas de policy INSERT : seules les routes serveur (service role) écrivent.
drop policy if exists "admin_notifications admin select" on public.admin_notifications;
create policy "admin_notifications admin select" on public.admin_notifications
  for select to authenticated using (public.is_admin());

drop policy if exists "admin_notifications admin update" on public.admin_notifications;
create policy "admin_notifications admin update" on public.admin_notifications
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin_notifications admin delete" on public.admin_notifications;
create policy "admin_notifications admin delete" on public.admin_notifications
  for delete to authenticated using (public.is_admin());

-- ── 2. Fichiers partagés admin → client ─────────────────────
create table if not exists public.client_files (
  id            uuid primary key default gen_random_uuid(),
  client_id     uuid not null references public.clients(id) on delete cascade,
  name          text not null,
  storage_path  text not null unique,
  size_bytes    bigint,
  uploaded_by   uuid references public.users(id) on delete set null,
  created_at    timestamptz not null default now()
);

create index if not exists client_files_client_idx
  on public.client_files (client_id, created_at desc);

alter table public.client_files enable row level security;

drop policy if exists "client_files admin all" on public.client_files;
create policy "client_files admin all" on public.client_files
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "client_files client read own" on public.client_files;
create policy "client_files client read own" on public.client_files
  for select to authenticated
  using (exists (
    select 1 from public.clients c
    where c.id = client_files.client_id and c.user_id = auth.uid()
  ));

-- ── 3. Bucket Storage privé (PDF, 20 Mo max) ────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('client-files', 'client-files', false, 20971520, array['application/pdf'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "client-files admin all" on storage.objects;
create policy "client-files admin all" on storage.objects
  for all to authenticated
  using (bucket_id = 'client-files' and public.is_admin())
  with check (bucket_id = 'client-files' and public.is_admin());

-- Un client ne lit que le dossier portant l'id de sa fiche client
drop policy if exists "client-files client read own" on storage.objects;
create policy "client-files client read own" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'client-files'
    and exists (
      select 1 from public.clients c
      where c.user_id = auth.uid()
        and c.id::text = (storage.foldername(name))[1]
    )
  );
