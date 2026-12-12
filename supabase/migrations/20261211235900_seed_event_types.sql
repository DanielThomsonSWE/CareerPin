insert into public.event_types (name)
values ('filter'), ('attendance')
on conflict (name) do nothing;
