-- Apply once in Supabase SQL Editor to update an existing project.
-- Table grants are separate from RLS; the existing policies continue to limit rows.
grant usage on schema public to anon, authenticated, service_role;
grant select on all tables in schema public to anon, authenticated;
grant insert, update, delete on all tables in schema public to authenticated;
grant all privileges on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to authenticated, service_role;

alter default privileges in schema public
  grant select on tables to anon, authenticated;
alter default privileges in schema public
  grant insert, update, delete on tables to authenticated;
alter default privileges in schema public
  grant all privileges on tables to service_role;

insert into public.categories (name, slug, icon, sort_order) values
  ('Tablets & E-readers', 'tablets-e-readers', 'smartphone', 19),
  ('Chargers & Cables', 'chargers-cables', 'plug-zap', 20),
  ('USB Drives', 'usb-drives', 'plug-zap', 21),
  ('Cash', 'cash', 'wallet', 22),
  ('Water Bottles', 'water-bottles', 'package', 23),
  ('Umbrellas', 'umbrellas', 'package', 24),
  ('Stationery', 'stationery', 'book-open', 25),
  ('Sports Equipment', 'sports-equipment', 'package', 26),
  ('Footwear', 'footwear', 'package', 27),
  ('Musical Instruments', 'musical-instruments', 'package', 28),
  ('Bicycle Accessories', 'bicycle-accessories', 'package', 29)
on conflict (slug) do nothing;

insert into public.locations (name, slug, sort_order)
values ('Other', 'other', 99)
on conflict (slug) do nothing;
