-- Clear existing event logs before moving to event type references.
delete from public.events;

create table if not exists public.event_types (
  id uuid primary key default gen_random_uuid(),
  name text not null unique
);

alter table public.event_types enable row level security;

revoke all on public.event_types from anon, authenticated;
grant select on public.event_types to authenticated;

create policy "Authenticated users can read event types"
  on public.event_types
  for select
  to authenticated
  using (true);

alter table public.events
  add column if not exists event_type_id uuid
    references public.event_types (id) on delete restrict;
