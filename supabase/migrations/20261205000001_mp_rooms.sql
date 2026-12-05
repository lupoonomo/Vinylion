-- VINYLION Multiplayer Rooms & Rate-Limit Tables
-- Run this in Supabase SQL Editor (or via `supabase db push`)

create table if not exists public.mp_rooms (
  code text primary key,
  host_ip_key text not null,
  pack_id text not null default 'all',
  pack_title text not null,
  prompt_ids jsonb not null default '[]'::jsonb,
  status text not null default 'waiting' check (status in ('waiting', 'playing', 'finished')),
  current_round integer not null default 0,
  players jsonb not null default '[]'::jsonb,
  rematch_votes jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_mp_rooms_updated_at
  on public.mp_rooms (updated_at);

create index if not exists idx_mp_rooms_status_host_ip
  on public.mp_rooms (status, host_ip_key);

create table if not exists public.mp_rate_limits (
  bucket_key text primary key,
  hits integer not null default 0,
  reset_at timestamptz not null,
  locked_until timestamptz
);

create index if not exists idx_mp_rate_limits_reset_at
  on public.mp_rate_limits (reset_at);

-- Lock down tables: only server-side secret/service_role key accesses these via /api/mp/*
alter table public.mp_rooms enable row level security;
alter table public.mp_rate_limits enable row level security;

revoke all on table public.mp_rooms from anon, authenticated;
revoke all on table public.mp_rate_limits from anon, authenticated;
