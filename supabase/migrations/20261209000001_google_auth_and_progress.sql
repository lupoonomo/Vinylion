-- VINYLION / ATLASION Google Account Auth & Cloud Progress Sync
-- Run this in Supabase SQL Editor (or via `supabase db push`)

-- 1. Link players table to Supabase Auth users (Google accounts)
alter table public.players
  add column if not exists auth_user_id uuid references auth.users(id) on delete cascade,
  add column if not exists avatar_url text;

alter table public.players
  alter column token_hash drop not null;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'players_auth_user_id_unique'
      and conrelid = 'public.players'::regclass
  ) then
    alter table public.players
      add constraint players_auth_user_id_unique unique (auth_user_id);
  end if;
end $$;

-- 2. Cloud-synced game progress (stats, streaks, completed dives, catch logs, settings)
create table if not exists public.player_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  progress jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create index if not exists idx_player_progress_updated_at
  on public.player_progress (updated_at desc);

-- Lock down table: only server-side secret key accesses this via /api/user/*
alter table public.player_progress enable row level security;

revoke all on table public.player_progress from anon, authenticated;
