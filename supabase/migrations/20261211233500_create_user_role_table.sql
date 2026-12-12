create table if not exists public.user_role (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'user'
    check (role in ('user', 'event_organizer', 'admin')),
  created_at timestamptz not null default now()
);

alter table public.user_role enable row level security;

revoke all on public.user_role from anon, authenticated;
grant select on public.user_role to authenticated;

create policy "Users can read their own role"
  on public.user_role
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create or replace function public.set_new_user_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  assigned_role text;
begin
  assigned_role := case
    when new.raw_user_meta_data ->> 'is_event_organizer' = 'true' then 'event_organizer'
    else 'user'
  end;

  insert into public.user_role (user_id, role)
  values (new.id, assigned_role);

  return new;
end;
$$;

revoke execute on function public.set_new_user_role() from public, anon, authenticated;

create trigger on_auth_user_created_set_role
  after insert on auth.users
  for each row execute function public.set_new_user_role();
