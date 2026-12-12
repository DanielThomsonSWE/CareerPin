-- Keep access to event records limited to signed-in users.
create table if not exists public.events (
  id uuid primary key default gen_random_uuid()
);

alter table public.events enable row level security;

revoke all on public.events from anon, authenticated;
grant select, insert, update, delete on public.events to authenticated;

create policy "Authenticated users can access events"
  on public.events
  for all
  to authenticated
  using (true)
  with check (true);
