create table if not exists public.events (
  id text primary key default gen_random_uuid()::text,
  company text not null,
  title text not null,
  description text not null,
  start_time timestamptz not null,
  end_time timestamptz not null,
  location_name text not null,
  latitude double precision,
  longitude double precision,
  source text not null,
  organizer_name text,
  source_url text,
  logo_url text,
  logo_key text check (
    logo_key is null or logo_key in ('roblox', 'samsung', 'jane-street', 'databricks', 'stripe')
  ),
  tags text[] not null default '{}',
  industries text[] not null default '{}',
  majors text[] not null default '{}',
  max_capacity integer check (max_capacity is null or max_capacity >= 0),
  initial_headcount integer check (
    initial_headcount is null
    or (initial_headcount >= 0 and (max_capacity is null or initial_headcount <= max_capacity))
  ),
  is_virtual boolean not null default false,
  created_at timestamptz not null default now(),
  constraint events_end_after_start check (end_time > start_time),
  constraint events_latitude_range check (latitude is null or latitude between -90 and 90),
  constraint events_longitude_range check (longitude is null or longitude between -180 and 180)
);

alter table public.events enable row level security;

revoke all on public.events from anon, authenticated;
grant select on public.events to authenticated;

create policy "Authenticated users can read events"
  on public.events
  for select
  to authenticated
  using (true);
