-- Store non-sensitive feature usage context for the operations dashboard.
insert into public.interaction_types (name)
values ('feature')
on conflict (name) do nothing;

alter table public.interactions
  add column if not exists screen text,
  add column if not exists metadata jsonb not null default '{}'::jsonb;

create index if not exists interactions_interaction_created_at_idx
  on public.interactions (interaction, created_at desc);
