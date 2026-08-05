-- Déclenchement quotidien du digest via pg_cron + pg_net.
-- Le secret d'authentification de la Edge Function (CRON_SECRET) est stocké
-- dans Supabase Vault sous le nom 'cron_secret', jamais en clair ici.
create extension if not exists pg_cron with schema extensions;
create extension if not exists pg_net with schema extensions;

select cron.schedule(
  'daily-digest',
  '0 7 * * *',
  $$
  select net.http_post(
    url := 'https://obmszvrmipjbazcdiqgh.supabase.co/functions/v1/digest',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (
        select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret'
      )
    )
  );
  $$
);
