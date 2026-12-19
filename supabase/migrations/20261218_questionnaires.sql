-- ============================================================
-- The Smart Way — questionnaire de coaching
-- À exécuter une fois dans Supabase → SQL Editor
-- (nécessite public.is_admin(), créée par la migration 20261216)
-- ============================================================

create table if not exists public.questionnaires (
  id            uuid primary key default gen_random_uuid(),
  client_id     uuid not null references public.clients(id) on delete cascade,
  token         text not null unique,
  status        text not null default 'sent' check (status in ('sent', 'submitted')),
  answers       jsonb not null default '{}'::jsonb,
  consent_at    timestamptz,                 -- consentement explicite (données de santé)
  sent_at       timestamptz not null default now(),
  expires_at    timestamptz not null,
  submitted_at  timestamptz,
  created_at    timestamptz not null default now()
);

create index if not exists questionnaires_client_idx
  on public.questionnaires (client_id, created_at desc);

alter table public.questionnaires enable row level security;

-- Aucune policy pour les clients : le formulaire public passe uniquement par
-- les routes serveur (service role) avec le token. Seuls les admins lisent ici.
drop policy if exists "questionnaires admin select" on public.questionnaires;
create policy "questionnaires admin select" on public.questionnaires
  for select to authenticated using (public.is_admin());

drop policy if exists "questionnaires admin delete" on public.questionnaires;
create policy "questionnaires admin delete" on public.questionnaires
  for delete to authenticated using (public.is_admin());
