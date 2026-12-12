alter table public.event_types rename to interaction_types;
alter table public.events rename to interactions;

alter table public.interactions rename column event to interaction;
alter table public.interactions
  rename column event_type_id to interaction_type_id;
