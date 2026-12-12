alter table public.filter_options
  add constraint filter_options_id_filter_type_unique
  unique (id, filter_type_id);

alter table public.interactions
  add column if not exists filter_type_id uuid default null
    references public.filter_types (id),
  add column if not exists filter_option_id uuid default null;

alter table public.interactions
  add constraint interactions_filter_references_pair_check
  check ((filter_type_id is null) = (filter_option_id is null));

alter table public.interactions
  add constraint interactions_filter_option_type_fkey
  foreign key (filter_option_id, filter_type_id)
  references public.filter_options (id, filter_type_id);
