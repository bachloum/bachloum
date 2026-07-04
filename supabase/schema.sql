-- LiveLab schema
-- Run this once in the Supabase SQL editor (Project > SQL Editor > New query).
--
-- Security model: the Next.js app talks to these tables exclusively through
-- server-side code (Server Actions / Server Components) using the
-- SUPABASE_SERVICE_ROLE_KEY, which bypasses Row Level Security. RLS is left
-- enabled with NO policies below, so the anon/public and authenticated
-- Supabase API keys cannot read or write anything directly (defense in
-- depth: even if the anon key leaked, requests/programs stay inaccessible).

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- requests: one row per formal request submitted on the public form.
-- Contains personal data (name, contact) -> admin-only, never public.
-- ---------------------------------------------------------------------
create table if not exists public.requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  contact text not null,
  tier text not null check (tier in ('L1','L2','L3','L4','L5','L6')),
  category text not null,
  detail text not null default '',
  country text not null default '',
  source text not null default 'online' check (source in ('online','inperson','whatsapp','phone')),
  session_lang text not null default 'fr',
  route text not null check (route in ('core','redirect','external')),
  group_key text not null,
  consent boolean not null default false
);

create index if not exists requests_group_key_idx on public.requests (group_key);
create index if not exists requests_created_at_idx on public.requests (created_at desc);

alter table public.requests enable row level security;

-- ---------------------------------------------------------------------
-- programs: pilots launched (from a request group reaching 3, or added
-- manually by the admin). Publicly readable where status = 'pilot' via
-- the admin-only server code (no personal data lives here).
-- ---------------------------------------------------------------------
create table if not exists public.programs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  group_key text not null,
  category text not null,
  label_fr text not null,
  label_en text not null,
  tiers jsonb not null default '{}'::jsonb,
  langs jsonb not null default '{}'::jsonb,
  pro text not null default '',
  description text not null default '',
  schedule text not null default '',
  status text not null default 'pilot' check (status in ('pilot','closed'))
);

create index if not exists programs_status_idx on public.programs (status);

alter table public.programs enable row level security;

-- ---------------------------------------------------------------------
-- threshold_notifications: guards the "3rd request in a category" email
-- so it fires exactly once per group, even under concurrent submissions.
-- ---------------------------------------------------------------------
create table if not exists public.threshold_notifications (
  group_key text primary key,
  notified_at timestamptz not null default now()
);

alter table public.threshold_notifications enable row level security;
