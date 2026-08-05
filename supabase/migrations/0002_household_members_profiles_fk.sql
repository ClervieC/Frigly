-- household_members.user_id référençait auth.users(id), ce qui empêche PostgREST
-- de résoudre l'embed `profiles(...)` (pas de FK directe household_members -> profiles).
-- profiles.id référence déjà auth.users(id) et est peuplée par le trigger
-- handle_new_user à l'inscription, donc la chaîne reste valide.
alter table household_members
  drop constraint household_members_user_id_fkey;

alter table household_members
  add constraint household_members_user_id_fkey
  foreign key (user_id) references profiles(id) on delete cascade;
