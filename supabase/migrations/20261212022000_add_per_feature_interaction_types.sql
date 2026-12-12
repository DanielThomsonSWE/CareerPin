-- Give each tracked feature/button its own interaction type for dashboard analysis.
insert into public.interaction_types (name)
values
  ('settings_opened'),
  ('filters_opened'),
  ('search_submitted'),
  ('map_tab_selected'),
  ('events_tab_selected'),
  ('contribute_tab_selected'),
  ('route_requested'),
  ('contribute_role_selected')
on conflict (name) do nothing;
