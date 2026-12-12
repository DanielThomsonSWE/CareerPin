create table if not exists public.filter_types (
  id uuid primary key default gen_random_uuid(),
  name text not null unique
);

create table if not exists public.filter_options (
  id uuid primary key default gen_random_uuid(),
  filter_type_id uuid not null references public.filter_types (id) on delete cascade,
  value text not null,
  label text not null,
  sort_order integer not null default 0,
  unique (filter_type_id, value)
);

alter table public.filter_types enable row level security;
alter table public.filter_options enable row level security;

revoke all on public.filter_types, public.filter_options from anon, authenticated;
grant select on public.filter_types, public.filter_options to authenticated;

create policy "Authenticated users can read filter types"
  on public.filter_types
  for select
  to authenticated
  using (true);

create policy "Authenticated users can read filter options"
  on public.filter_options
  for select
  to authenticated
  using (true);

insert into public.filter_types (name)
values ('industry'), ('major'), ('time'), ('tags')
on conflict (name) do nothing;

insert into public.filter_options (filter_type_id, value, label, sort_order)
select filter_types.id, options.value, options.label, options.sort_order
from (values
  ('industry', '', 'All industries', 0),
  ('industry', 'Aerospace', 'Aerospace', 1),
  ('industry', 'Business', 'Business', 2),
  ('industry', 'Data Science', 'Data Science', 3),
  ('industry', 'Energy', 'Energy', 4),
  ('industry', 'Entrepreneurship', 'Entrepreneurship', 5),
  ('industry', 'Finance', 'Finance', 6),
  ('industry', 'Gaming', 'Gaming', 7),
  ('industry', 'Healthcare', 'Healthcare', 8),
  ('industry', 'Manufacturing', 'Manufacturing', 9),
  ('industry', 'Public Sector', 'Public Sector', 10),
  ('industry', 'Supply Chain', 'Supply Chain', 11),
  ('industry', 'Technology', 'Technology', 12),

  ('major', '', 'All majors', 0),
  ('major', 'Aerospace Engineering', 'Aerospace Engineering', 1),
  ('major', 'Biomedical Engineering', 'Biomedical Engineering', 2),
  ('major', 'Business Administration', 'Business Administration', 3),
  ('major', 'Computational Media', 'Computational Media', 4),
  ('major', 'Computer Science', 'Computer Science', 5),
  ('major', 'Data Science', 'Data Science', 6),
  ('major', 'Electrical Engineering', 'Electrical Engineering', 7),
  ('major', 'Industrial Design', 'Industrial Design', 8),
  ('major', 'Industrial Engineering', 'Industrial Engineering', 9),
  ('major', 'Mathematics', 'Mathematics', 10),
  ('major', 'Mechanical Engineering', 'Mechanical Engineering', 11),
  ('major', 'Physics', 'Physics', 12),
  ('major', 'Public Policy', 'Public Policy', 13),

  ('time', '', 'All upcoming', 0),
  ('time', '1d', 'Next 1 day', 1),
  ('time', '2d', 'Next 2 days', 2),
  ('time', '1w', 'Next 1 week', 3),
  ('time', '2w', 'Next 2 weeks', 4),
  ('time', '10d', 'Next 10 days', 5),
  ('time', '30d', 'Next 30 days', 6),
  ('time', 'pastYear', 'Past year', 7),

  ('tags', '', 'All tags', 0),
  ('tags', 'Food', 'Food', 1),
  ('tags', 'QR Code', 'QR Code', 2),
  ('tags', 'Recruiter', 'Recruiter', 3),
  ('tags', 'Swag', 'Swag', 4),
  ('tags', 'Hiring', 'Hiring', 5),
  ('tags', 'Networking', 'Networking', 6),
  ('tags', 'Conference', 'Conference', 7),
  ('tags', 'Hackathon', 'Hackathon', 8),
  ('tags', 'Guidance', 'Guidance', 9),
  ('tags', 'Virtual', 'Virtual', 10),
  ('tags', 'In-person', 'In-person', 11),
  ('tags', 'Employer Info', 'Employer Info', 12)
) as options(filter_type_name, value, label, sort_order)
join public.filter_types as filter_types
  on filter_types.name = options.filter_type_name
on conflict (filter_type_id, value) do nothing;
