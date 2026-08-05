-- Statistiques mensuelles du foyer ("X kg sauvés ce mois-ci") : agrégat de item_events,
-- déjà scopé par RLS sur la table sous-jacente.
create view v_household_monthly_stats
with (security_invoker = true) as
select
  household_id,
  date_trunc('month', created_at) as month,
  sum(weight_grams) filter (where action = 'consumed') as grams_saved,
  sum(weight_grams) filter (where action = 'wasted') as grams_wasted
from item_events
group by household_id, date_trunc('month', created_at);
