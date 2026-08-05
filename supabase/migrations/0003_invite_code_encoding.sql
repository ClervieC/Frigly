-- 'base64url' n'est pas un format supporté par encode() sur Postgres 17
-- (seuls 'base64'/'hex'/'escape' le sont) : on encode en base64 standard
-- puis on le rend URL-safe manuellement.
alter table household_invites
  alter column code set default
    rtrim(
      replace(replace(encode(extensions.gen_random_bytes(9), 'base64'), '+', '-'), '/', '_'),
      '='
    );
