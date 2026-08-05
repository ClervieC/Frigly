-- profiles_select_own limitait chaque utilisateur à son propre profil,
-- rendant les noms des autres membres invisibles sur l'écran membres/admin.
-- On ajoute une politique permissive supplémentaire : un profil est visible
-- par quiconque partage au moins un foyer avec son titulaire.
create policy "profiles_select_household_members" on profiles for select
using (
  exists (
    select 1 from household_members hm1
    join household_members hm2 on hm1.household_id = hm2.household_id
    where hm1.user_id = profiles.id and hm2.user_id = auth.uid()
  )
);
