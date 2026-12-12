-- Each user can reach only their own lists and items. The database enforces
-- this itself, so an edited URL or a hand-made API request can't get around it.

-- Signed-in users only. The anon role (signed-out visitors) still has no access.
grant select, insert, delete on public.lists, public.items to authenticated;
-- Only these columns can be changed. Ids, owners and an item's list are fixed.
grant update (name) on public.lists to authenticated;
grant update (text, done) on public.items to authenticated;

create policy "Users read their own lists" on public.lists
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Users create their own lists" on public.lists
  for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "Users update their own lists" on public.lists
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Users delete their own lists" on public.lists
  for delete to authenticated
  using (user_id = (select auth.uid()));

create policy "Users read their own items" on public.items
  for select to authenticated
  using (user_id = (select auth.uid()));

-- The list must belong to the same user, or anyone could add to someone else's list.
create policy "Users add items to their own lists" on public.items
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.lists
      where lists.id = items.list_id and lists.user_id = (select auth.uid())
    )
  );

create policy "Users update their own items" on public.items
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Users delete their own items" on public.items
  for delete to authenticated
  using (user_id = (select auth.uid()));

-- Keep very long text out of the database.
alter table public.lists
  add constraint lists_name_length check (char_length(name) <= 100);
alter table public.items
  add constraint items_text_length check (char_length(text) <= 500);
