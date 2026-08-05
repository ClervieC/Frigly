-- Photo pour les restes (et produits si besoin plus tard) : bucket privé,
-- accès scopé par foyer via le chemin de fichier {household_id}/{...}.
alter table items add column photo_url text;

insert into storage.buckets (id, name, public)
values ('item-photos', 'item-photos', false)
on conflict (id) do nothing;

create policy "item_photos_select_member" on storage.objects for select
  using (bucket_id = 'item-photos' and is_household_member((storage.foldername(name))[1]::uuid));
create policy "item_photos_insert_member" on storage.objects for insert
  with check (bucket_id = 'item-photos' and is_household_member((storage.foldername(name))[1]::uuid));
create policy "item_photos_delete_member" on storage.objects for delete
  using (bucket_id = 'item-photos' and is_household_member((storage.foldername(name))[1]::uuid));
