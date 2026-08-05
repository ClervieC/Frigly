-- Produits sans date de péremption (papier toilette, entretien, hygiène...).
alter table category_defaults alter column default_expiry_days drop not null;
alter table category_defaults alter column default_weight_grams drop not null;
alter table items alter column expiration_date drop not null;

insert into category_defaults (category, label_fr, default_expiry_days, default_weight_grams, sort_order) values
  ('household', 'Entretien / hygiène', null, null, 150)
on conflict (category) do nothing;
