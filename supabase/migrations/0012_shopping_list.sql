-- Liste de courses partagée par foyer, même modèle de droits égaux que items.
create table shopping_list_items (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  name text not null,
  checked boolean not null default false,
  added_by uuid not null references profiles(id),
  created_at timestamptz not null default now()
);

alter table shopping_list_items enable row level security;

create policy "shopping_list_items_select_member" on shopping_list_items for select
  using (is_household_member(household_id));
create policy "shopping_list_items_insert_member" on shopping_list_items for insert
  with check (is_household_member(household_id));
create policy "shopping_list_items_update_member" on shopping_list_items for update
  using (is_household_member(household_id));
create policy "shopping_list_items_delete_member" on shopping_list_items for delete
  using (is_household_member(household_id));

alter publication supabase_realtime add table shopping_list_items;
