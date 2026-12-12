alter table public.interactions
  add column if not exists event_id text default null
    references public.events (id) on delete set null;
