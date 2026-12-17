-- ============================================================
-- The Smart Way — actu quotidienne (résumés IA validés par le coach)
-- À exécuter une fois dans Supabase → SQL Editor
-- Prérequis : la fonction public.is_admin() (migration 20261216)
-- ============================================================

-- Une ligne par jour : ~10 Ko (5 articles). Négligeable : ~4 Mo / an.
create table if not exists public.daily_news (
  id            uuid primary key default gen_random_uuid(),
  news_date     date not null unique,                 -- jour (heure de Paris)
  status        text not null default 'draft'
                check (status in ('draft', 'published')),
  articles      jsonb not null
                check (jsonb_typeof(articles) = 'array'),
  model         text,
  generated_at  timestamptz not null default now(),
  published_at  timestamptz
);

create index if not exists daily_news_published_idx
  on public.daily_news (news_date desc) where status = 'published';

alter table public.daily_news enable row level security;

-- Pas d'INSERT pour les clients : seul le serveur (service role) génère les brouillons.

-- Les utilisateurs connectés ne lisent que ce qui est publié
drop policy if exists "daily_news read published" on public.daily_news;
create policy "daily_news read published" on public.daily_news
  for select to authenticated using (status = 'published');

-- Le coach lit, édite, publie, supprime
drop policy if exists "daily_news admin all" on public.daily_news;
create policy "daily_news admin all" on public.daily_news
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
