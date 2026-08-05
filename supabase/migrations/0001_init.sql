-- Frigly — schéma initial : foyers, membres, invitations, catégories, profils

create extension if not exists pgcrypto;

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now()
);

create table households (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table household_members (
  household_id uuid not null references households(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('admin', 'member')),
  joined_at timestamptz not null default now(),
  primary key (household_id, user_id)
);

create table household_invites (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  code text not null unique default encode(extensions.gen_random_bytes(9), 'base64url'),
  created_by uuid not null references auth.users(id),
  expires_at timestamptz not null default (now() + interval '7 days'),
  max_uses int default 1,
  uses_count int not null default 0,
  revoked boolean not null default false,
  created_at timestamptz not null default now()
);

create table category_defaults (
  category text primary key,
  label_fr text not null,
  default_expiry_days int not null,
  default_weight_grams int not null,
  sort_order int not null default 0
);

-- ---------------------------------------------------------------------------
-- profil auto-créé à l'inscription

create function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, split_part(new.email, '@', 1));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ---------------------------------------------------------------------------
-- fonctions helper RLS (SECURITY DEFINER pour éviter la récursion RLS)

create function is_household_member(hid uuid) returns boolean
language sql security definer stable set search_path = public as $$
  select exists (
    select 1 from household_members
    where household_id = hid and user_id = auth.uid()
  );
$$;

create function is_household_admin(hid uuid) returns boolean
language sql security definer stable set search_path = public as $$
  select exists (
    select 1 from household_members
    where household_id = hid and user_id = auth.uid() and role = 'admin'
  );
$$;

-- ---------------------------------------------------------------------------
-- RPCs foyers (contournent le problème "œuf et poule" de RLS sur household_members)

create function create_household(p_name text) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  insert into households (name, created_by) values (p_name, auth.uid()) returning id into v_id;
  insert into household_members (household_id, user_id, role) values (v_id, auth.uid(), 'admin');
  return v_id;
end;
$$;

create function redeem_invite(p_code text) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_invite household_invites%rowtype;
begin
  select * into v_invite from household_invites where code = p_code for update;

  if not found then
    raise exception 'invite not found';
  end if;
  if v_invite.revoked then
    raise exception 'invite revoked';
  end if;
  if v_invite.expires_at <= now() then
    raise exception 'invite expired';
  end if;
  if v_invite.max_uses is not null and v_invite.uses_count >= v_invite.max_uses then
    raise exception 'invite already used';
  end if;

  insert into household_members (household_id, user_id, role)
  values (v_invite.household_id, auth.uid(), 'member')
  on conflict (household_id, user_id) do nothing;

  update household_invites set uses_count = uses_count + 1 where id = v_invite.id;

  return v_invite.household_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- RLS

alter table profiles enable row level security;
alter table households enable row level security;
alter table household_members enable row level security;
alter table household_invites enable row level security;
alter table category_defaults enable row level security;

create policy "profiles_select_own" on profiles for select using (id = auth.uid());
create policy "profiles_update_own" on profiles for update using (id = auth.uid());

create policy "households_select_member" on households for select using (is_household_member(id));
create policy "households_insert_any_auth" on households for insert with check (auth.uid() is not null);
create policy "households_update_admin" on households for update using (is_household_admin(id));
create policy "households_delete_admin" on households for delete using (is_household_admin(id));

create policy "household_members_select_member" on household_members for select using (is_household_member(household_id));
create policy "household_members_delete_admin_or_self" on household_members for delete
  using (is_household_admin(household_id) or user_id = auth.uid());
create policy "household_members_update_admin" on household_members for update using (is_household_admin(household_id));

create policy "household_invites_select_admin" on household_invites for select using (is_household_admin(household_id));
create policy "household_invites_insert_admin" on household_invites for insert with check (is_household_admin(household_id));
create policy "household_invites_update_admin" on household_invites for update using (is_household_admin(household_id));

create policy "category_defaults_select_all" on category_defaults for select using (auth.uid() is not null);

-- ---------------------------------------------------------------------------
-- seed catégories par défaut (jours de péremption + poids moyen par unité)

insert into category_defaults (category, label_fr, default_expiry_days, default_weight_grams, sort_order) values
  ('vegetable_fresh', 'Légume frais', 7, 300, 10),
  ('fruit_fresh', 'Fruit frais', 7, 200, 20),
  ('dairy', 'Produit laitier', 10, 125, 30),
  ('cheese', 'Fromage', 14, 200, 40),
  ('meat_raw', 'Viande crue', 3, 400, 50),
  ('fish', 'Poisson', 2, 300, 60),
  ('eggs', 'Œufs', 25, 60, 70),
  ('bread', 'Pain', 4, 400, 80),
  ('deli', 'Charcuterie', 5, 150, 90),
  ('canned', 'Conserve', 730, 400, 100),
  ('frozen', 'Surgelé', 180, 400, 110),
  ('condiment', 'Condiment / sauce', 90, 250, 120),
  ('beverage', 'Boisson', 30, 500, 130),
  ('leftover', 'Reste / plat cuisiné', 3, 400, 140),
  ('other', 'Autre', 14, 250, 999)
on conflict (category) do nothing;
