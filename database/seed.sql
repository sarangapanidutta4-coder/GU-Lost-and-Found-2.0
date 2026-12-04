-- Reference data. Safe to re-run. Admins can edit categories/locations later in the Admin area.

insert into public.settings (key, value, description) values
  ('allowed_email_domains', '[]'::jsonb, 'Allowed signup email domains, e.g. ["gauhati.ac.in"]. Empty array = any email.'),
  ('auto_approve_reports', 'false'::jsonb, 'If true, new reports are published without admin review.'),
  ('max_reports_per_day', '5'::jsonb, 'Maximum reports a single user can submit per 24 hours.'),
  ('max_image_mb', '5'::jsonb, 'Informational. Also update the storage bucket limit + NEXT_PUBLIC_MAX_IMAGE_MB.'),
  ('first_admin_emails', '[]'::jsonb, 'Emails promoted to admin automatically at signup, e.g. ["you@example.com"].')
on conflict (key) do nothing;

insert into public.categories (name, slug, icon, sort_order) values
  ('ID Card', 'id-card', 'id-card', 1),
  ('Aadhaar Card', 'aadhaar-card', 'fingerprint', 2),
  ('PAN Card', 'pan-card', 'credit-card', 3),
  ('University Documents', 'university-documents', 'file-text', 4),
  ('Wallet', 'wallet', 'wallet', 5),
  ('Mobile Phone', 'mobile-phone', 'smartphone', 6),
  ('Laptop', 'laptop', 'laptop', 7),
  ('Earphones', 'earphones', 'headphones', 8),
  ('Keys', 'keys', 'key-round', 9),
  ('Books', 'books', 'book-open', 10),
  ('Bags', 'bags', 'backpack', 11),
  ('Watches', 'watches', 'watch', 12),
  ('Jewellery', 'jewellery', 'gem', 13),
  ('Glasses', 'glasses', 'glasses', 14),
  ('Certificates', 'certificates', 'award', 15),
  ('Academic Documents', 'academic-documents', 'graduation-cap', 16),
  ('Electronics', 'electronics', 'plug-zap', 17),
  ('Clothing', 'clothing', 'shirt', 18),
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
  ('Bicycle Accessories', 'bicycle-accessories', 'package', 29),
  ('Other', 'other', 'package', 99)
on conflict (slug) do nothing;

insert into public.locations (name, slug, sort_order) values
  ('Main Gate', 'main-gate', 1),
  ('Academic Area', 'academic-area', 2),
  ('Administrative Building', 'administrative-building', 3),
  ('Library', 'library', 4),
  ('University Auditorium', 'university-auditorium', 5),
  ('Boys'' Hostel Area', 'boys-hostel-area', 6),
  ('Girls'' Hostel Area', 'girls-hostel-area', 7),
  ('Playground', 'playground', 8),
  ('Canteen', 'canteen', 9),
  ('Department Buildings', 'department-buildings', 10),
  ('Bus/Transport Area', 'bus-transport-area', 11),
  ('Market Area', 'market-area', 12),
  ('Examination Buildings', 'examination-buildings', 13),
  ('Other', 'other', 99)
on conflict (slug) do nothing;
