-- ============================================================
-- Redline — contract storage schema
-- Run this in Supabase → SQL Editor (one time).
-- Safe to re-run: drops/recreates policies idempotently.
-- ============================================================

-- Trigram extension powers fast, forgiving "search as you type".
create extension if not exists pg_trgm;

create table if not exists public.contracts (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  file_name    text not null,
  title        text not null,
  risk_score   int,
  verdict      text,
  parties_text text,
  search_text  text,          -- title + file + parties + clause titles (searched)
  analysis     jsonb not null  -- the full Analysis object, reloaded into the dashboard
);

create index if not exists contracts_user_created_idx
  on public.contracts (user_id, created_at desc);

create index if not exists contracts_search_trgm_idx
  on public.contracts using gin (search_text gin_trgm_ops);

-- Row-Level Security: every user can only see/modify their own rows.
alter table public.contracts enable row level security;

drop policy if exists own_select on public.contracts;
drop policy if exists own_insert on public.contracts;
drop policy if exists own_update on public.contracts;
drop policy if exists own_delete on public.contracts;

create policy own_select on public.contracts
  for select using (auth.uid() = user_id);
create policy own_insert on public.contracts
  for insert with check (auth.uid() = user_id);
create policy own_update on public.contracts
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy own_delete on public.contracts
  for delete using (auth.uid() = user_id);
