-- Produits et restes : la liste unique triée par urgence, coeur fonctionnel de l'app.

create table items (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  type text not null check (type in ('product', 'leftover')),
  name text not null,
  category text references category_defaults(category),
  barcode text,
  quantity_unit_count numeric not null default 1 check (quantity_unit_count >= 0),
  initial_unit_count numeric not null default 1,
  weight_grams_per_unit numeric,
  expiration_date date not null,
  prep_date date,
  status text not null default 'active' check (status in ('active', 'done')),
  added_by uuid not null references profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint leftover_has_prep_date check (type <> 'leftover' or prep_date is not null)
);

create index items_household_active_idx on items (household_id, expiration_date) where status = 'active';

create table item_events (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references items(id) on delete cascade,
  household_id uuid not null references households(id) on delete cascade,
  actor_id uuid not null references profiles(id),
  action text not null check (action in ('consumed', 'wasted')),
  units numeric not null check (units > 0),
  weight_grams numeric,
  created_at timestamptz not null default now()
);

create index item_events_household_month_idx on item_events (household_id, created_at);

alter table items enable row level security;
alter table item_events enable row level security;

create policy "items_select_member" on items for select using (is_household_member(household_id));
create policy "items_insert_member" on items for insert with check (is_household_member(household_id));
create policy "items_update_member" on items for update using (is_household_member(household_id));
create policy "items_delete_member" on items for delete using (is_household_member(household_id));

create policy "item_events_select_member" on item_events for select using (is_household_member(household_id));
create policy "item_events_insert_member" on item_events for insert
  with check (is_household_member(household_id) and actor_id = auth.uid());

create function mark_item_progress(p_item_id uuid, p_action text, p_units numeric)
returns void language plpgsql security invoker set search_path = public as $$
declare
  v_household_id uuid;
  v_remaining numeric;
  v_weight_per_unit numeric;
begin
  select household_id, quantity_unit_count, weight_grams_per_unit
    into v_household_id, v_remaining, v_weight_per_unit
  from items where id = p_item_id
  for update;

  if v_household_id is null then
    raise exception 'item not found';
  end if;
  if p_units > v_remaining then
    raise exception 'units exceed remaining quantity';
  end if;

  insert into item_events (item_id, household_id, actor_id, action, units, weight_grams)
  values (p_item_id, v_household_id, auth.uid(), p_action, p_units, p_units * coalesce(v_weight_per_unit, 0));

  update items
    set quantity_unit_count = quantity_unit_count - p_units,
        status = case when quantity_unit_count - p_units <= 0 then 'done' else status end,
        updated_at = now()
  where id = p_item_id;
end;
$$;

alter publication supabase_realtime add table items;
