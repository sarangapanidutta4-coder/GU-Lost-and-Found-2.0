-- OPTIONAL, development only. Fictional demo reports.
-- Requires at least one signed-up user (the earliest user becomes the demo owner).
-- Run AFTER schema.sql and seed.sql. Safe to skip in production.

do $$
declare
  uid uuid := (select id from auth.users order by created_at limit 1);
begin
  if uid is null then
    raise notice 'No users yet. Register an account in the app first, then run demo_data.sql.';
    return;
  end if;

  insert into public.items (type, title, description, category_id, location_id, location_detail, event_date, event_time,
                            brand, color, identifying_features, status, user_id, reporter_name, reporter_department, condition)
  select * from (values
    ('found'::public.item_type, 'Black Wallet',
      'Black leather wallet found on a reading table near the second-floor stacks. Contains some cards. Owner should describe the contents to claim.',
      (select id from public.categories where slug = 'wallet'), (select id from public.locations where slug = 'library'),
      'Second floor reading area', current_date - 2, '15:30'::time, null, 'Black', 'Slightly worn corners, stitched edge',
      'approved'::public.item_status, uid, 'Demo Student', 'Department of Physics', 'Good'),
    ('lost', 'Blue Backpack',
      'Blue backpack with a laptop sleeve and two notebooks, lost after evening study group near the hostel entrance.',
      (select id from public.categories where slug = 'bags'), (select id from public.locations where slug = 'boys-hostel-area'),
      'Near the hostel gate', current_date - 1, '19:00'::time, 'Wildcraft', 'Blue', 'Keychain with a small red football on the zip',
      'approved', uid, 'Demo Scholar', 'Department of Commerce', null),
    ('found', 'Student ID Card',
      'University student ID card found near the gate. Name is partially worn. Identification numbers are not shown here.',
      (select id from public.categories where slug = 'id-card'), (select id from public.locations where slug = 'main-gate'),
      'Next to the security booth', current_date, '09:10'::time, null, 'White', 'Blue lanyard attached',
      'approved', uid, 'Demo Staff', 'Administration', 'Good'),
    ('lost', 'Scientific Calculator',
      'Casio scientific calculator with initials scratched on the back, left in the exam preparation room.',
      (select id from public.categories where slug = 'electronics'), (select id from public.locations where slug = 'department-buildings'),
      'ECE Department, ground floor lab', current_date - 3, '11:45'::time, 'Casio', 'Black', 'Initials scratched on the battery cover',
      'approved', uid, 'Demo Student', 'Department of Electronics and Communication Engineering', null),
    ('found', 'Wired Earphones',
      'White wired earphones with a tangled cable found on a bench in the canteen seating area.',
      (select id from public.categories where slug = 'earphones'), (select id from public.locations where slug = 'canteen'),
      'Bench near the counter', current_date - 4, '13:20'::time, null, 'White', 'Left earbud has a small crack',
      'recovered', uid, 'Demo Student', 'Department of Chemistry', 'Fair'),
    ('lost', 'Silver Wrist Watch',
      'Silver analog wrist watch with a brown leather strap, last seen around the auditorium after a seminar.',
      (select id from public.categories where slug = 'watches'), (select id from public.locations where slug = 'university-auditorium'),
      'Lobby area', current_date - 5, '16:00'::time, 'Titan', 'Silver', 'Engraved initials on the back',
      'approved', uid, 'Demo Faculty', 'Department of English', null)
  ) as v(type, title, description, category_id, location_id, location_detail, event_date, event_time,
         brand, color, identifying_features, status, user_id, reporter_name, reporter_department, condition);

  raise notice 'Inserted demo reports for user %', uid;
end $$;
