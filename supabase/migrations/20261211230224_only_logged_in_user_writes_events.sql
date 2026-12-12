-- Replace the broad authenticated-user policy with owner-checked writes.
drop policy if exists "Authenticated users can access events" on public.events;

create policy "Authenticated users can read events"
  on public.events
  for select
  to authenticated
  using (true);

create policy "Users can insert their own events"
  on public.events
  for insert
  to authenticated
  with check (user_id = (select auth.uid()));

create policy "Users can update their own events"
  on public.events
  for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Users can delete their own events"
  on public.events
  for delete
  to authenticated
  using (user_id = (select auth.uid()));
