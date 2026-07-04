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
  route text not null check (route in ('core','redirect','external','jaambar')),
  group_key text not null,
  consent boolean not null default false,
  perspective text not null default '',
  perspective_detail text not null default ''
);

create index if not exists requests_group_key_idx on public.requests (group_key);
create index if not exists requests_created_at_idx on public.requests (created_at desc);

alter table public.requests enable row level security;

-- Bring an existing installation's requests table up to date (safe to
-- re-run: each statement is a no-op once already applied).
alter table public.requests add column if not exists perspective text not null default '';
alter table public.requests add column if not exists perspective_detail text not null default '';
alter table public.requests drop constraint if exists requests_route_check;
alter table public.requests add constraint requests_route_check
  check (route in ('core','redirect','external','jaambar'));

-- ---------------------------------------------------------------------
-- programs: pilots launched (from a request group reaching 3, launched
-- early by admin override, or added manually). Publicly readable where
-- status = 'pilot' or 'graduated' via the admin-only server code (no
-- personal data lives here). A program is never deleted once graduated
-- -- it's part of the lab's public track record.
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
  status text not null default 'pilot' check (status in ('pilot','graduated','closed')),
  origin text not null default 'threshold' check (origin in ('threshold','override','manual')),
  graduated_org_name text not null default '',
  graduated_org_url text not null default '',
  graduated_at timestamptz,
  feedback_token text unique not null default replace(gen_random_uuid()::text, '-', '')
);

create index if not exists programs_status_idx on public.programs (status);
create index if not exists programs_feedback_token_idx on public.programs (feedback_token);

alter table public.programs enable row level security;

-- Bring an existing installation's programs table up to date.
alter table public.programs add column if not exists origin text not null default 'threshold';
alter table public.programs add column if not exists graduated_org_name text not null default '';
alter table public.programs add column if not exists graduated_org_url text not null default '';
alter table public.programs add column if not exists graduated_at timestamptz;
alter table public.programs add column if not exists feedback_token text unique
  default replace(gen_random_uuid()::text, '-', '');
update public.programs set feedback_token = replace(gen_random_uuid()::text, '-', '')
  where feedback_token is null;
alter table public.programs alter column feedback_token set not null;
alter table public.programs drop constraint if exists programs_status_check;
alter table public.programs add constraint programs_status_check
  check (status in ('pilot','graduated','closed'));
alter table public.programs drop constraint if exists programs_origin_check;
alter table public.programs add constraint programs_origin_check
  check (origin in ('threshold','override','manual'));

-- ---------------------------------------------------------------------
-- threshold_notifications: guards the "3rd request in a category" email
-- so it fires exactly once per group, even under concurrent submissions.
-- ---------------------------------------------------------------------
create table if not exists public.threshold_notifications (
  group_key text primary key,
  notified_at timestamptz not null default now()
);

alter table public.threshold_notifications enable row level security;

-- ---------------------------------------------------------------------
-- jaambar_catalog: admin-editable list of request categories that
-- already run permanently at Jaambar Academy. A matching request is
-- still logged (it's demand data) but routed with route='jaambar'
-- instead of core/redirect/external. Grows as more programs graduate.
-- ---------------------------------------------------------------------
create table if not exists public.jaambar_catalog (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  category text not null unique,
  label_fr text not null,
  label_en text not null,
  org_name text not null default 'Jaambar Academy',
  org_url text not null default 'https://jaambaracademy.org',
  active boolean not null default true
);

alter table public.jaambar_catalog enable row level security;

-- Seed with Jaambar Academy's current permanent catalog, mapped onto
-- LiveLab's existing request categories. This mapping is a starting
-- point -- edit freely in the admin panel as the real catalog evolves.
insert into public.jaambar_catalog (category, label_fr, label_en)
values
  ('english', 'Programme Langues FR/EN/ES/DE', 'FR/EN/ES/DE Language Program'),
  ('prodev', 'Développement Professionnel', 'Professional Development'),
  ('persodev', 'Jaam — Gestion Relationnelle', 'Jaam — Relationship Management'),
  ('wellbeing', 'Santé Mentale & Bien-être', 'Mental Health & Wellbeing'),
  ('worklife', 'Acquisition de Compétences', 'Skills Acquisition'),
  ('halalfinance', 'Finance Halal & Éthique', 'Halal & Ethical Finance'),
  ('halalmanagement', 'Ihsan — Croissance Éthique', 'Ihsan — Ethical Growth')
on conflict (category) do nothing;

-- ---------------------------------------------------------------------
-- perspectives: admin-editable list of the federation's "lenses" a
-- requester can indicate on the request form. Only Jaambar (the only
-- org that exists today) carries a real org_url; the rest are
-- demand-measurement labels until their org launches.
-- ---------------------------------------------------------------------
create table if not exists public.perspectives (
  id text primary key,
  label_fr text not null,
  label_en text not null,
  org_url text not null default '',
  status text not null default 'active' check (status in ('active','coming_soon')),
  sort_order int not null default 0,
  is_default boolean not null default false
);

alter table public.perspectives enable row level security;

insert into public.perspectives (id, label_fr, label_en, org_url, status, sort_order, is_default)
values
  ('jaambar', 'Afrique de l''Ouest — Jaambar Academy', 'West Africa — Jaambar Academy', 'https://jaambaracademy.org', 'active', 0, true),
  ('wigo', 'Afrique — Wigo Africa', 'Africa — Wigo Africa', '', 'coming_soon', 1, false),
  ('salaam', 'Monde musulman — Salaam Internationals', 'Muslim World — Salaam Internationals', '', 'coming_soon', 2, false),
  ('pioneer', 'International — Pioneer Internationales', 'International — Pioneer Internationales', '', 'coming_soon', 3, false),
  ('spectrum', 'Global Black — Spectrum', 'Global Black — Spectrum', '', 'coming_soon', 4, false),
  ('other', 'Autre / Other', 'Autre / Other', '', 'active', 5, false)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- proposals: public "propose a program" submissions. Name/contact/
-- credentials are personal data -> admin-only, never exposed publicly.
-- An accepted proposal (status='accepted', catalog_active=true) becomes
-- a selectable category on the request form, identified by the id
-- 'proposal:<uuid>' so demand accumulates toward the launch threshold
-- exactly like any other category.
-- ---------------------------------------------------------------------
create table if not exists public.proposals (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  contact text not null,
  country text not null default '',
  title text not null,
  description text not null default '',
  tiers jsonb not null default '[]'::jsonb,
  languages jsonb not null default '[]'::jsonb,
  perspective text not null default '',
  perspective_detail text not null default '',
  self_facilitate boolean not null default false,
  credentials text not null default '',
  consent boolean not null default false,
  status text not null default 'new' check (status in ('new','reviewing','accepted','rejected')),
  internal_notes text not null default '',
  catalog_active boolean not null default false
);

create index if not exists proposals_status_idx on public.proposals (status);

alter table public.proposals enable row level security;

-- ---------------------------------------------------------------------
-- feedback_responses: participant feedback submitted through a pilot's
-- tokenized share link (programs.feedback_token) -- no login required.
-- ---------------------------------------------------------------------
create table if not exists public.feedback_responses (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  program_id uuid not null references public.programs(id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  would_recommend boolean not null,
  worked text not null default '',
  missing text not null default '',
  next_suggestion text not null default ''
);

create index if not exists feedback_responses_program_id_idx on public.feedback_responses (program_id);

alter table public.feedback_responses enable row level security;
