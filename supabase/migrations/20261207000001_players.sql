-- VINYLION / ATLASION Players Table (Unique Usernames for Future Leaderboards)
-- Run this in Supabase SQL Editor (or via `supabase db push`)

create table if not exists public.players (
  id bigint generated always as identity primary key,
  username text not null,
  username_lower text generated always as (lower(username)) stored not null,
  token_hash text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  constraint players_username_format check (username ~ '^[A-Za-z0-9][A-Za-z0-9_-]{2,19}$'),
  constraint players_username_lower_unique unique (username_lower),
  constraint players_token_hash_unique unique (token_hash)
);

create index if not exists idx_players_created_at
  on public.players (created_at desc);

-- Lock down table: only server-side secret key accesses this via /api/user/*
alter table public.players enable row level security;

revoke all on table public.players from anon, authenticated;
revoke all on sequence public.players_id_seq from anon, authenticated;
