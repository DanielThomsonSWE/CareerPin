alter table public.events
  add column if not exists event text,
  add column if not exists user_id uuid,
  add column if not exists created_at timestamptz;
