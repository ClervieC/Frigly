-- Abonnements aux notifications push, deux pipelines : mobile natif (Expo Push)
-- et navigateur (Web Push / VAPID). Un utilisateur peut avoir plusieurs appareils.

create table push_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  platform text not null check (platform in ('expo', 'web')),
  token text not null,
  created_at timestamptz not null default now(),
  unique (user_id, platform, token)
);

alter table push_tokens enable row level security;

create policy "push_tokens_select_own" on push_tokens for select using (user_id = auth.uid());
create policy "push_tokens_insert_own" on push_tokens for insert with check (user_id = auth.uid());
create policy "push_tokens_delete_own" on push_tokens for delete using (user_id = auth.uid());
