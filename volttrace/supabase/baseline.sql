-- Run ONLY against a fresh Supabase development database before applying migrations.
-- The existing VoltTrace hosted project already has these four learning tables.
create type public.complaint_priority as enum ('low','medium','high','critical');
create table public.charging_stations (
  id uuid primary key default gen_random_uuid(),
  name text not null, locality text not null,
  is_active boolean not null default true, created_at timestamptz not null default now(),
  constraint unique_station unique(name,locality)
);
create unique index unique_station_normalized on public.charging_stations(lower(btrim(name)),lower(btrim(locality)));
create table public.departments (
  id uuid primary key default gen_random_uuid(), name text not null,
  is_active boolean not null default true, created_at timestamptz not null default now()
);
create table public.complaint_categories (
  id uuid primary key default gen_random_uuid(), name text not null unique,
  is_active boolean not null default true
);
create table public.complaints (
  id uuid primary key default gen_random_uuid(),
  station_id uuid not null references public.charging_stations(id) on delete restrict,
  subject text not null constraint valid_complaint_subject check(length(btrim(subject))>=5),
  description text not null, status text not null default 'submitted'
    constraint valid_complaint_status check(status in ('submitted','under_review','assigned','in_progress','resolved','closed')),
  created_at timestamptz not null default now(),
  priority public.complaint_priority not null default 'medium',
  category_id uuid references public.complaint_categories(id) on delete restrict
);
alter table public.charging_stations enable row level security;
alter table public.departments enable row level security;
alter table public.complaint_categories enable row level security;
alter table public.complaints enable row level security;
revoke all on public.charging_stations,public.departments,public.complaint_categories,public.complaints from public,anon,authenticated;
grant select on public.charging_stations to anon;
grant select,insert,update on public.charging_stations,public.departments,public.complaint_categories,public.complaints to service_role;
create policy public_read_active_stations on public.charging_stations for select to anon using(is_active);
