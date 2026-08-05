-- Foyers : statut actif/en pause (ex. maison secondaire visitée quelques mois par an).
-- N'importe quel membre peut basculer le statut (action de contenu partagé, pas admin) ;
-- la suppression du foyer reste une action admin distincte (households_delete_admin).
alter table households add column status text not null default 'active' check (status in ('active', 'paused'));

create policy "households_update_status_member" on households for update
  using (is_household_member(id))
  with check (is_household_member(id));

-- Correction a posteriori des détails d'un item (nom/catégorie/date limite) réservée à
-- l'admin. L'ajout, le marquage consommé/jeté restent ouverts à tous les membres via
-- mark_item_progress, qui passe en SECURITY DEFINER pour rester utilisable malgré le
-- durcissement du update brut ci-dessous.
drop policy "items_update_member" on items;
create policy "items_update_admin" on items for update using (is_household_admin(household_id));

create or replace function mark_item_progress(p_item_id uuid, p_action text, p_units numeric)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_household_id uuid;
  v_remaining numeric;
  v_weight_per_unit numeric;
begin
  select household_id, quantity_unit_count, weight_grams_per_unit
    into v_household_id, v_remaining, v_weight_per_unit
  from items where id = p_item_id
  for update;

  if v_household_id is null or not is_household_member(v_household_id) then
    raise exception 'not authorized';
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

-- Verrou dur sur prep_date (restes), quel que soit le chemin d'update emprunté.
create function prevent_prep_date_change() returns trigger
language plpgsql as $$
begin
  if old.prep_date is distinct from new.prep_date then
    raise exception 'prep_date is immutable once set';
  end if;
  return new;
end;
$$;
create trigger items_prevent_prep_date_change
  before update on items
  for each row execute function prevent_prep_date_change();
