-- =====================================================================
-- GU Lost & Found 2.0 — database schema, RLS, triggers, storage
-- Run once in: Supabase Dashboard > SQL Editor > New query > Run
-- Then run database/seed.sql (reference data) and, optionally,
-- database/demo_data.sql (fictional demo items).
-- =====================================================================

create extension if not exists pg_trgm;
create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------
do $$ begin
  create type public.item_type as enum ('lost', 'found');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.item_status as enum ('pending', 'approved', 'rejected', 'flagged', 'recovered', 'hidden');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.claim_status as enum ('pending', 'approved', 'rejected', 'more_info');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------
-- Settings (admin-configurable)
-- ---------------------------------------------------------------------
create table if not exists public.settings (
  key text primary key,
  value jsonb not null,
  description text,
  updated_at timestamptz not null default now()
);

create or replace function public.setting(p_key text)
returns jsonb language sql stable security definer set search_path = public as $$
  select value from public.settings where key = p_key
$$;

-- ---------------------------------------------------------------------
-- Core tables
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text not null default '',
  department text,
  programme text,
  semester text,
  college text,
  hostel text,
  phone text,
  is_suspended boolean not null default false,
  is_flagged boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  icon text not null default 'package',
  sort_order int not null default 100,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.locations (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  sort_order int not null default 100,
  is_active boolean not null default true,
  -- reserved for the future interactive campus map (0-100 percent of map image)
  map_x numeric,
  map_y numeric,
  created_at timestamptz not null default now()
);

create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  type public.item_type not null,
  title text not null check (char_length(title) between 3 and 120),
  description text not null check (char_length(description) between 10 and 2000),
  category_id uuid not null references public.categories(id),
  location_id uuid not null references public.locations(id),
  location_detail text check (char_length(location_detail) <= 300),
  event_date date not null check (event_date <= current_date + 1),
  event_time time,
  brand text check (char_length(brand) <= 80),
  color text check (char_length(color) <= 40),
  model text check (char_length(model) <= 80),
  identifying_features text check (char_length(identifying_features) <= 600),
  condition text check (char_length(condition) <= 120),
  additional_notes text check (char_length(additional_notes) <= 600),
  image_url text,
  image_path text,
  status public.item_status not null default 'pending',
  user_id uuid not null references auth.users(id) on delete cascade,
  -- public, display-only reporter info (never phone/email)
  reporter_name text not null default 'GU community member',
  reporter_department text,
  search_text text not null default '',
  -- reserved for future AI features (embeddings, OCR text, auto-category, spam score)
  ai_meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Private contact / sensitive details. Never publicly readable.
create table if not exists public.item_contacts (
  item_id uuid primary key references public.items(id) on delete cascade,
  contact_phone text check (char_length(contact_phone) <= 20),
  contact_email text check (char_length(contact_email) <= 254),
  programme text,
  semester text,
  college text,
  hostel text,
  kept_at text check (char_length(kept_at) <= 300),
  approx_value numeric check (approx_value is null or approx_value >= 0)
);

create table if not exists public.claims (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.items(id) on delete cascade,
  claimant_id uuid not null references auth.users(id) on delete cascade,
  message text not null check (char_length(message) between 10 and 1500),
  unique_feature text not null check (char_length(unique_feature) between 3 and 800),
  proof_path text,
  contact_phone text check (char_length(contact_phone) <= 20),
  contact_email text not null check (char_length(contact_email) <= 254),
  status public.claim_status not null default 'pending',
  reviewer_note text check (char_length(reviewer_note) <= 800),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (item_id, claimant_id)
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null,
  title text not null,
  body text,
  link text,
  data jsonb not null default '{}'::jsonb,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.items(id) on delete cascade,
  reporter_id uuid not null references auth.users(id) on delete cascade,
  reason text not null check (reason in ('spam','fake','harassment','inappropriate','incorrect','suspicious','other')),
  details text check (char_length(details) <= 800),
  status text not null default 'open' check (status in ('open','reviewed','dismissed')),
  created_at timestamptz not null default now(),
  unique (item_id, reporter_id)
);

create table if not exists public.item_matches (
  id uuid primary key default gen_random_uuid(),
  lost_item_id uuid not null references public.items(id) on delete cascade,
  found_item_id uuid not null references public.items(id) on delete cascade,
  score int not null default 0,
  source text not null default 'auto' check (source in ('auto','user','ai')),
  status text not null default 'suggested' check (status in ('suggested','dismissed','confirmed')),
  created_at timestamptz not null default now(),
  unique (lost_item_id, found_item_id)
);

create table if not exists public.activity_logs (
  id bigint generated always as identity primary key,
  actor_id uuid,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  email text not null check (char_length(email) between 5 and 254),
  message text not null check (char_length(message) between 10 and 2000),
  user_id uuid references auth.users(id) on delete set null,
  is_resolved boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.error_logs (
  id bigint generated always as identity primary key,
  message text not null,
  context jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------
create index if not exists items_status_created_idx on public.items (status, created_at desc);
create index if not exists items_type_status_idx on public.items (type, status);
create index if not exists items_category_idx on public.items (category_id);
create index if not exists items_location_idx on public.items (location_id);
create index if not exists items_user_idx on public.items (user_id);
create index if not exists items_event_date_idx on public.items (event_date desc);
create index if not exists items_updated_idx on public.items (updated_at desc);
create index if not exists items_search_trgm_idx on public.items using gin (search_text gin_trgm_ops);
create index if not exists items_title_trgm_idx on public.items using gin (title gin_trgm_ops);
create index if not exists claims_item_idx on public.claims (item_id);
create index if not exists claims_claimant_idx on public.claims (claimant_id);
create index if not exists notifications_user_idx on public.notifications (user_id, is_read, created_at desc);
create index if not exists reports_item_idx on public.reports (item_id, status);
create index if not exists matches_lost_idx on public.item_matches (lost_item_id);
create index if not exists matches_found_idx on public.item_matches (found_item_id);
create index if not exists activity_created_idx on public.activity_logs (created_at desc);

-- ---------------------------------------------------------------------
-- Helper functions
-- ---------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid())
$$;

create or replace function public.is_active_user()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select not is_suspended from public.profiles where id = auth.uid()), false)
$$;

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- Internal: create a notification. Not callable by clients.
create or replace function public.notify(
  p_user uuid, p_type text, p_title text, p_body text default null,
  p_link text default null, p_data jsonb default '{}'::jsonb
) returns void language plpgsql security definer set search_path = public as $$
begin
  insert into public.notifications (user_id, type, title, body, link, data)
  values (p_user, p_type, p_title, p_body, p_link, coalesce(p_data, '{}'::jsonb));
end $$;
revoke all on function public.notify(uuid, text, text, text, text, jsonb) from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- New user -> profile (+ configurable email-domain gate + admin bootstrap)
-- ---------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  allowed jsonb;
  admins jsonb;
  dom text;
  is_boot boolean := false;
  dom_ok boolean := false;
begin
  admins := public.setting('first_admin_emails');
  is_boot := admins is not null and admins @> to_jsonb(lower(coalesce(new.email, '')));

  allowed := public.setting('allowed_email_domains');
  if not is_boot and allowed is not null and jsonb_typeof(allowed) = 'array' and jsonb_array_length(allowed) > 0 then
    dom := lower(split_part(coalesce(new.email, ''), '@', 2));
    select exists (
      select 1 from jsonb_array_elements_text(allowed) d
      where dom = lower(d) or dom like '%.' || lower(d)
    ) into dom_ok;
    if not dom_ok then
      raise exception 'Registration is limited to approved university email domains.';
    end if;
  end if;

  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(nullif(new.raw_user_meta_data->>'full_name', ''), nullif(new.raw_user_meta_data->>'name', ''), split_part(coalesce(new.email, ''), '@', 1))
  ) on conflict (id) do nothing;

  if is_boot then
    insert into public.admin_users (user_id) values (new.id) on conflict do nothing;
  end if;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.guard_profile()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or public.is_admin() then
    return new;
  end if;
  if (new.is_suspended, new.is_flagged, new.email, new.id)
     is distinct from (old.is_suspended, old.is_flagged, old.email, old.id) then
    raise exception 'You cannot change protected profile fields.';
  end if;
  return new;
end $$;

drop trigger if exists profiles_guard on public.profiles;
create trigger profiles_guard before update on public.profiles
  for each row execute function public.guard_profile();
drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------
-- Items: search text, guard (rate limit / status control), notifications
-- ---------------------------------------------------------------------
create or replace function public.items_prepare()
returns trigger language plpgsql security definer set search_path = public as $$
declare cat text; loc text;
begin
  select name into cat from public.categories where id = new.category_id;
  select name into loc from public.locations where id = new.location_id;
  new.search_text := lower(concat_ws(' ', new.title, new.description, new.brand, new.color, new.model,
                                     new.identifying_features, new.location_detail, cat, loc, new.type::text));
  return new;
end $$;

create or replace function public.items_guard()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  max_per_day int;
  auto boolean;
  cnt int;
begin
  -- Service role / SQL editor (no JWT user) and admins are trusted.
  if auth.uid() is null or public.is_admin() then
    return new;
  end if;

  auto := coalesce((public.setting('auto_approve_reports') #>> '{}')::boolean, false);

  if tg_op = 'INSERT' then
    max_per_day := coalesce((public.setting('max_reports_per_day') #>> '{}')::int, 5);
    select count(*) into cnt from public.items
      where user_id = auth.uid() and created_at > now() - interval '24 hours';
    if cnt >= max_per_day then
      raise exception 'Daily report limit reached. Please try again tomorrow.';
    end if;
    new.user_id := auth.uid();
    new.status := case when auto then 'approved'::public.item_status else 'pending'::public.item_status end;
    return new;
  end if;

  -- UPDATE by a non-admin owner
  if new.user_id is distinct from old.user_id or new.type is distinct from old.type then
    raise exception 'Protected fields cannot be changed.';
  end if;

  if new.status is distinct from old.status then
    if not (
      (new.status = 'recovered' and old.status = 'approved')
      or (new.status = 'hidden' and old.status in ('pending','approved','rejected'))
    ) then
      raise exception 'You cannot change the status this way.';
    end if;
  elsif old.status in ('approved', 'rejected') and (
      (new.title, new.description, new.image_url, new.category_id, new.location_id, new.event_date)
      is distinct from
      (old.title, old.description, old.image_url, old.category_id, old.location_id, old.event_date)
  ) then
    -- Edited content is re-reviewed unless auto-approve is on.
    new.status := case when auto then old.status else 'pending'::public.item_status end;
  end if;
  return new;
end $$;

drop trigger if exists items_prepare_trg on public.items;
create trigger items_prepare_trg before insert or update on public.items
  for each row execute function public.items_prepare();
drop trigger if exists items_guard_trg on public.items;
create trigger items_guard_trg before insert or update on public.items
  for each row execute function public.items_guard();
drop trigger if exists items_touch on public.items;
create trigger items_touch before update on public.items
  for each row execute function public.touch_updated_at();

-- Matching (simple, explainable scoring; replaceable by AI later)
create or replace function public.find_matches(p_item uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  it public.items%rowtype;
  o public.items%rowtype;
  sc int;
  mid uuid;
  lost_id uuid;
  found_id uuid;
begin
  select * into it from public.items where id = p_item;
  if not found or it.status <> 'approved' then return; end if;

  for o in
    select * from public.items x
    where x.type <> it.type and x.status = 'approved'
      and x.category_id = it.category_id and x.user_id <> it.user_id
  loop
    sc := 3;
    if o.location_id = it.location_id then sc := sc + 2; end if;
    if abs(o.event_date - it.event_date) <= 7 then sc := sc + 2; end if;
    if similarity(o.title, it.title) > 0.35 then sc := sc + 4; end if;
    if it.color is not null and o.color is not null and lower(it.color) = lower(o.color) then sc := sc + 1; end if;

    if sc >= 8 then
      lost_id := case when it.type = 'lost' then it.id else o.id end;
      found_id := case when it.type = 'found' then it.id else o.id end;
      mid := null;
      insert into public.item_matches (lost_item_id, found_item_id, score, source)
      values (lost_id, found_id, sc, 'auto')
      on conflict (lost_item_id, found_item_id) do nothing
      returning id into mid;

      if mid is not null then
        perform public.notify(it.user_id, 'possible_match', 'Possible match found',
          'We found a report that may match "' || it.title || '".', '/items/' || o.id, jsonb_build_object('item_id', o.id));
        perform public.notify(o.user_id, 'possible_match', 'Possible match found',
          'We found a report that may match "' || o.title || '".', '/items/' || it.id, jsonb_build_object('item_id', it.id));
      end if;
    end if;
  end loop;
end $$;
revoke all on function public.find_matches(uuid) from public, anon, authenticated;

create or replace function public.items_after_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'UPDATE' and new.status is distinct from old.status then
    if new.status = 'approved' then
      perform public.notify(new.user_id, 'report_approved', 'Your report was approved',
        '"' || new.title || '" is now visible to the GU community.', '/items/' || new.id, jsonb_build_object('item_id', new.id));
    elsif new.status = 'rejected' then
      perform public.notify(new.user_id, 'report_rejected', 'Your report was not approved',
        '"' || new.title || '" did not pass review. You can edit and resubmit it.', '/items/' || new.id, jsonb_build_object('item_id', new.id));
    elsif new.status = 'recovered' then
      perform public.notify(new.user_id, 'item_recovered', 'Item marked as recovered',
        '"' || new.title || '" was marked as recovered.', '/items/' || new.id, jsonb_build_object('item_id', new.id));
    end if;
  end if;

  if new.status = 'approved' and (tg_op = 'INSERT' or old.status is distinct from 'approved') then
    perform public.find_matches(new.id);
  end if;
  return null;
end $$;

drop trigger if exists items_after_trg on public.items;
create trigger items_after_trg after insert or update of status on public.items
  for each row execute function public.items_after_change();

-- ---------------------------------------------------------------------
-- Claims
-- ---------------------------------------------------------------------
create or replace function public.claims_guard()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  it public.items%rowtype;
  cnt int;
begin
  select * into it from public.items where id = new.item_id;
  if not found then raise exception 'Item not found.'; end if;

  if auth.uid() is null or public.is_admin() then
    return new;
  end if;

  if tg_op = 'INSERT' then
    if it.status <> 'approved' then raise exception 'This item is not open for claims.'; end if;
    if it.user_id = auth.uid() then raise exception 'You cannot claim your own report.'; end if;
    select count(*) into cnt from public.claims where claimant_id = auth.uid() and created_at > now() - interval '24 hours';
    if cnt >= 10 then raise exception 'Daily claim limit reached.'; end if;
    new.claimant_id := auth.uid();
    new.status := 'pending';
    new.reviewer_note := null;
    return new;
  end if;

  -- UPDATE
  if (new.item_id, new.claimant_id) is distinct from (old.item_id, old.claimant_id) then
    raise exception 'Protected fields cannot be changed.';
  end if;

  if auth.uid() = old.claimant_id then
    -- claimant may only respond to a "more info" request
    if old.status <> 'more_info' then raise exception 'This claim can no longer be edited.'; end if;
    if new.reviewer_note is distinct from old.reviewer_note then raise exception 'Protected fields cannot be changed.'; end if;
    new.status := 'pending';
    return new;
  elsif auth.uid() = it.user_id then
    -- item owner may only change status + note
    if (new.message, new.unique_feature, new.proof_path, new.contact_phone, new.contact_email)
       is distinct from (old.message, old.unique_feature, old.proof_path, old.contact_phone, old.contact_email) then
      raise exception 'You can only review the claim.';
    end if;
    return new;
  end if;
  raise exception 'Not allowed.';
end $$;

drop trigger if exists claims_guard_trg on public.claims;
create trigger claims_guard_trg before insert or update on public.claims
  for each row execute function public.claims_guard();
drop trigger if exists claims_touch on public.claims;
create trigger claims_touch before update on public.claims
  for each row execute function public.touch_updated_at();

create or replace function public.claims_after_change()
returns trigger language plpgsql security definer set search_path = public as $$
declare it public.items%rowtype;
begin
  select * into it from public.items where id = new.item_id;

  if tg_op = 'INSERT' then
    perform public.notify(it.user_id, 'claim_submitted', 'New claim on your report',
      'Someone believes "' || it.title || '" is theirs. Review their answers.', '/dashboard/reports/' || it.id, jsonb_build_object('item_id', it.id, 'claim_id', new.id));
    return null;
  end if;

  if new.status is distinct from old.status then
    if new.status = 'approved' then
      perform public.notify(new.claimant_id, 'claim_approved', 'Your claim was approved',
        'You can now view the reporter''s contact details for "' || it.title || '". Verify in person and stay safe.', '/items/' || it.id, jsonb_build_object('item_id', it.id));
      update public.items set status = 'recovered' where id = it.id and status = 'approved';
      update public.claims set status = 'rejected', reviewer_note = coalesce(reviewer_note, 'This item has been recovered.')
        where item_id = it.id and id <> new.id and status in ('pending', 'more_info');
    elsif new.status = 'rejected' then
      perform public.notify(new.claimant_id, 'claim_rejected', 'Your claim was not approved',
        coalesce(new.reviewer_note, 'The reporter could not verify ownership for "' || it.title || '".'), '/dashboard/claims', jsonb_build_object('item_id', it.id));
    elsif new.status = 'more_info' then
      perform public.notify(new.claimant_id, 'claim_more_info', 'More information requested',
        coalesce(new.reviewer_note, 'Please add more details about "' || it.title || '".'), '/dashboard/claims', jsonb_build_object('item_id', it.id));
    elsif new.status = 'pending' and old.status = 'more_info' then
      perform public.notify(it.user_id, 'claim_submitted', 'Claim updated',
        'A claimant added more information for "' || it.title || '".', '/dashboard/reports/' || it.id, jsonb_build_object('item_id', it.id, 'claim_id', new.id));
    end if;
  end if;
  return null;
end $$;

drop trigger if exists claims_after_trg on public.claims;
create trigger claims_after_trg after insert or update of status on public.claims
  for each row execute function public.claims_after_change();

-- ---------------------------------------------------------------------
-- Abuse reports
-- ---------------------------------------------------------------------
create or replace function public.reports_guard()
returns trigger language plpgsql security definer set search_path = public as $$
declare cnt int; open_cnt int;
begin
  if tg_op = 'INSERT' then
    if auth.uid() is not null then
      new.reporter_id := auth.uid();
      new.status := 'open';
      select count(*) into cnt from public.reports where reporter_id = auth.uid() and created_at > now() - interval '24 hours';
      if cnt >= 10 then raise exception 'Daily report limit reached.'; end if;
    end if;
  end if;
  return new;
end $$;

drop trigger if exists reports_guard_trg on public.reports;
create trigger reports_guard_trg before insert on public.reports
  for each row execute function public.reports_guard();

create or replace function public.reports_after_insert()
returns trigger language plpgsql security definer set search_path = public as $$
declare open_cnt int;
begin
  select count(*) into open_cnt from public.reports where item_id = new.item_id and status = 'open';
  if open_cnt >= 3 then
    update public.items set status = 'flagged' where id = new.item_id and status = 'approved';
  end if;
  return null;
end $$;

drop trigger if exists reports_after_trg on public.reports;
create trigger reports_after_trg after insert on public.reports
  for each row execute function public.reports_after_insert();

-- ---------------------------------------------------------------------
-- Activity log (generic, for admin audit trail)
-- ---------------------------------------------------------------------
create or replace function public.log_activity()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_table_name = 'items' and new.status is distinct from old.status then
    insert into public.activity_logs (actor_id, action, entity_type, entity_id, metadata)
    values (auth.uid(), 'item_status:' || new.status::text, 'item', new.id, jsonb_build_object('from', old.status, 'to', new.status));
  elsif tg_table_name = 'claims' and new.status is distinct from old.status then
    insert into public.activity_logs (actor_id, action, entity_type, entity_id, metadata)
    values (auth.uid(), 'claim_status:' || new.status::text, 'claim', new.id, jsonb_build_object('from', old.status, 'to', new.status));
  elsif tg_table_name = 'profiles' and (new.is_suspended is distinct from old.is_suspended or new.is_flagged is distinct from old.is_flagged) then
    insert into public.activity_logs (actor_id, action, entity_type, entity_id, metadata)
    values (auth.uid(), 'user_moderation', 'user', new.id, jsonb_build_object('suspended', new.is_suspended, 'flagged', new.is_flagged));
  end if;
  return null;
end $$;

drop trigger if exists items_log on public.items;
create trigger items_log after update on public.items for each row execute function public.log_activity();
drop trigger if exists claims_log on public.claims;
create trigger claims_log after update on public.claims for each row execute function public.log_activity();
drop trigger if exists profiles_log on public.profiles;
create trigger profiles_log after update on public.profiles for each row execute function public.log_activity();

-- ---------------------------------------------------------------------
-- RPCs used by the app
-- ---------------------------------------------------------------------

-- Public homepage numbers (no private data)
create or replace function public.get_public_stats()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'lost', (select count(*) from public.items where type = 'lost' and status in ('approved', 'recovered')),
    'found', (select count(*) from public.items where type = 'found' and status in ('approved', 'recovered')),
    'recovered', (select count(*) from public.items where status = 'recovered'),
    'users', (select count(*) from public.profiles)
  )
$$;
grant execute on function public.get_public_stats() to anon, authenticated;

-- Reveal private contact info only to: owner, admin, or an approved claimant
create or replace function public.get_item_contact(p_item uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare it public.items%rowtype; c public.item_contacts%rowtype; allowed boolean;
begin
  if auth.uid() is null then raise exception 'Please log in.'; end if;
  select * into it from public.items where id = p_item;
  if not found then raise exception 'Item not found.'; end if;
  allowed := it.user_id = auth.uid()
    or public.is_admin()
    or exists (select 1 from public.claims where item_id = p_item and claimant_id = auth.uid() and status = 'approved');
  if not allowed then raise exception 'Contact details are only shared after a claim is approved.'; end if;
  select * into c from public.item_contacts where item_id = p_item;
  return jsonb_build_object(
    'name', it.reporter_name,
    'phone', c.contact_phone,
    'email', c.contact_email,
    'kept_at', c.kept_at
  );
end $$;
grant execute on function public.get_item_contact(uuid) to authenticated;

-- "Contact Reporter": secure in-app message, no contact details exposed
create or replace function public.send_contact_message(p_item uuid, p_message text, p_share_contact boolean default false)
returns void language plpgsql security definer set search_path = public as $$
declare it public.items%rowtype; me public.profiles%rowtype; cnt int; extra jsonb := '{}'::jsonb;
begin
  if auth.uid() is null then raise exception 'Please log in.'; end if;
  if not public.is_active_user() then raise exception 'Your account is restricted.'; end if;
  if p_message is null or char_length(trim(p_message)) < 5 or char_length(p_message) > 800 then
    raise exception 'Message must be 5 to 800 characters.';
  end if;
  select * into it from public.items where id = p_item and status = 'approved';
  if not found then raise exception 'Item not found.'; end if;
  if it.user_id = auth.uid() then raise exception 'This is your own report.'; end if;
  select count(*) into cnt from public.notifications
    where type = 'message' and (data->>'from_user')::uuid = auth.uid() and created_at > now() - interval '1 hour';
  if cnt >= 5 then raise exception 'Too many messages. Please wait a while.'; end if;

  select * into me from public.profiles where id = auth.uid();
  if p_share_contact then
    extra := jsonb_build_object('reply_phone', me.phone, 'reply_email', me.email);
  end if;
  perform public.notify(it.user_id, 'message', 'Message about "' || it.title || '"',
    left(trim(p_message), 800), '/items/' || it.id,
    jsonb_build_object('item_id', it.id, 'from_user', auth.uid(), 'from_name', me.full_name) || extra);
end $$;
grant execute on function public.send_contact_message(uuid, text, boolean) to authenticated;

-- "Report a match": link one of your own reports to another report
create or replace function public.report_match(p_item uuid, p_my_item uuid)
returns void language plpgsql security definer set search_path = public as $$
declare a public.items%rowtype; b public.items%rowtype; lost_id uuid; found_id uuid; mid uuid;
begin
  if auth.uid() is null then raise exception 'Please log in.'; end if;
  select * into a from public.items where id = p_item and status = 'approved';
  select * into b from public.items where id = p_my_item and user_id = auth.uid() and status = 'approved';
  if a.id is null or b.id is null then raise exception 'Both reports must exist and be approved, and one must be yours.'; end if;
  if a.type = b.type then raise exception 'A match needs one lost and one found report.'; end if;
  if a.user_id = b.user_id then raise exception 'You cannot match your own reports together.'; end if;
  lost_id := case when a.type = 'lost' then a.id else b.id end;
  found_id := case when a.type = 'found' then a.id else b.id end;
  insert into public.item_matches (lost_item_id, found_item_id, score, source)
  values (lost_id, found_id, 0, 'user') on conflict (lost_item_id, found_item_id) do nothing returning id into mid;
  if mid is not null then
    perform public.notify(a.user_id, 'possible_match', 'Possible match reported',
      'A community member linked "' || b.title || '" to your report "' || a.title || '".', '/items/' || b.id, jsonb_build_object('item_id', b.id));
  end if;
end $$;
grant execute on function public.report_match(uuid, uuid) to authenticated;

-- Admin analytics in one round trip
create or replace function public.get_admin_analytics()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare r jsonb;
begin
  if not public.is_admin() then raise exception 'Forbidden.'; end if;
  select jsonb_build_object(
    'total_users', (select count(*) from public.profiles),
    'total_lost', (select count(*) from public.items where type = 'lost'),
    'total_found', (select count(*) from public.items where type = 'found'),
    'recovered', (select count(*) from public.items where status = 'recovered'),
    'pending_reports', (select count(*) from public.items where status = 'pending'),
    'pending_claims', (select count(*) from public.claims where status in ('pending', 'more_info')),
    'flagged', (select count(*) from public.items where status = 'flagged'),
    'open_abuse_reports', (select count(*) from public.reports where status = 'open'),
    'this_week', (select count(*) from public.items where created_at >= now() - interval '7 days'),
    'this_month', (select count(*) from public.items where created_at >= now() - interval '30 days'),
    'recovery_rate', (select case when count(*) = 0 then 0
        else round(100.0 * count(*) filter (where status = 'recovered') / count(*), 1) end
        from public.items where status in ('approved', 'recovered')),
    'by_category', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select c.name, count(i.id)::int as count from public.categories c
        left join public.items i on i.category_id = c.id
        group by c.name having count(i.id) > 0 order by count(i.id) desc limit 10) x),
    'by_location', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select l.name, count(i.id)::int as count from public.locations l
        left join public.items i on i.location_id = l.id
        group by l.name having count(i.id) > 0 order by count(i.id) desc limit 10) x),
    'monthly', (select coalesce(jsonb_agg(x order by x.sort), '[]'::jsonb) from (
        select m as sort, to_char(m, 'Mon') as month,
          (select count(*) from public.items i where date_trunc('month', i.created_at) = m)::int as reports,
          (select count(*) from public.items i where i.status = 'recovered' and date_trunc('month', i.updated_at) = m)::int as recovered
        from generate_series(date_trunc('month', now()) - interval '5 months', date_trunc('month', now()), interval '1 month') m) x)
  ) into r;
  return r;
end $$;
grant execute on function public.get_admin_analytics() to authenticated;

-- ---------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------
alter table public.settings enable row level security;
alter table public.profiles enable row level security;
alter table public.admin_users enable row level security;
alter table public.categories enable row level security;
alter table public.locations enable row level security;
alter table public.items enable row level security;
alter table public.item_contacts enable row level security;
alter table public.claims enable row level security;
alter table public.notifications enable row level security;
alter table public.reports enable row level security;
alter table public.item_matches enable row level security;
alter table public.activity_logs enable row level security;
alter table public.error_logs enable row level security;
alter table public.contact_messages enable row level security;

-- settings: everyone can read non-sensitive keys; only admins write
drop policy if exists settings_read on public.settings;
create policy settings_read on public.settings for select
  using (key <> 'first_admin_emails' or public.is_admin());
drop policy if exists settings_admin_write on public.settings;
create policy settings_admin_write on public.settings for all
  using (public.is_admin()) with check (public.is_admin());

-- profiles: own row, or admin
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles for select
  using (id = auth.uid() or public.is_admin());
drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles for update
  using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());

-- admin_users: visible to self/admins; writes only via SQL / service role
drop policy if exists admin_users_select on public.admin_users;
create policy admin_users_select on public.admin_users for select
  using (user_id = auth.uid() or public.is_admin());

-- categories / locations: public read, admin write
drop policy if exists categories_read on public.categories;
create policy categories_read on public.categories for select using (true);
drop policy if exists categories_admin on public.categories;
create policy categories_admin on public.categories for all
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists locations_read on public.locations;
create policy locations_read on public.locations for select using (true);
drop policy if exists locations_admin on public.locations;
create policy locations_admin on public.locations for all
  using (public.is_admin()) with check (public.is_admin());

-- items
drop policy if exists items_select on public.items;
create policy items_select on public.items for select
  using (status in ('approved', 'recovered') or user_id = auth.uid() or public.is_admin());
drop policy if exists items_insert on public.items;
create policy items_insert on public.items for insert to authenticated
  with check (user_id = auth.uid() and public.is_active_user());
drop policy if exists items_update on public.items;
create policy items_update on public.items for update to authenticated
  using ((user_id = auth.uid() and public.is_active_user()) or public.is_admin())
  with check ((user_id = auth.uid() and public.is_active_user()) or public.is_admin());
drop policy if exists items_delete on public.items;
create policy items_delete on public.items for delete to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- item_contacts: private to owner/admin (others use get_item_contact())
drop policy if exists item_contacts_select on public.item_contacts;
create policy item_contacts_select on public.item_contacts for select to authenticated
  using (public.is_admin() or exists (select 1 from public.items i where i.id = item_id and i.user_id = auth.uid()));
drop policy if exists item_contacts_insert on public.item_contacts;
create policy item_contacts_insert on public.item_contacts for insert to authenticated
  with check (exists (select 1 from public.items i where i.id = item_id and i.user_id = auth.uid()));
drop policy if exists item_contacts_update on public.item_contacts;
create policy item_contacts_update on public.item_contacts for update to authenticated
  using (public.is_admin() or exists (select 1 from public.items i where i.id = item_id and i.user_id = auth.uid()));

-- claims: claimant, item owner, admin
drop policy if exists claims_select on public.claims;
create policy claims_select on public.claims for select to authenticated
  using (claimant_id = auth.uid() or public.is_admin()
         or exists (select 1 from public.items i where i.id = item_id and i.user_id = auth.uid()));
drop policy if exists claims_insert on public.claims;
create policy claims_insert on public.claims for insert to authenticated
  with check (claimant_id = auth.uid() and public.is_active_user());
drop policy if exists claims_update on public.claims;
create policy claims_update on public.claims for update to authenticated
  using (claimant_id = auth.uid() or public.is_admin()
         or exists (select 1 from public.items i where i.id = item_id and i.user_id = auth.uid()));

-- notifications: own only (inserts happen only inside security-definer triggers)
drop policy if exists notifications_select on public.notifications;
create policy notifications_select on public.notifications for select to authenticated using (user_id = auth.uid());
drop policy if exists notifications_update on public.notifications;
create policy notifications_update on public.notifications for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists notifications_delete on public.notifications;
create policy notifications_delete on public.notifications for delete to authenticated using (user_id = auth.uid());

-- abuse reports
drop policy if exists reports_insert on public.reports;
create policy reports_insert on public.reports for insert to authenticated
  with check (reporter_id = auth.uid() and public.is_active_user());
drop policy if exists reports_select on public.reports;
create policy reports_select on public.reports for select to authenticated
  using (reporter_id = auth.uid() or public.is_admin());
drop policy if exists reports_admin_update on public.reports;
create policy reports_admin_update on public.reports for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- matches: visible to the owners of either report, and admins
drop policy if exists matches_select on public.item_matches;
create policy matches_select on public.item_matches for select to authenticated
  using (public.is_admin() or exists (
    select 1 from public.items i where i.id in (lost_item_id, found_item_id) and i.user_id = auth.uid()));
drop policy if exists matches_update on public.item_matches;
create policy matches_update on public.item_matches for update to authenticated
  using (public.is_admin() or exists (
    select 1 from public.items i where i.id in (lost_item_id, found_item_id) and i.user_id = auth.uid()));

-- contact form: anyone can submit (app adds CAPTCHA + rate limit); only admins read/resolve
drop policy if exists contact_insert on public.contact_messages;
create policy contact_insert on public.contact_messages for insert to anon, authenticated
  with check (user_id is null or user_id = auth.uid());
drop policy if exists contact_select on public.contact_messages;
create policy contact_select on public.contact_messages for select to authenticated using (public.is_admin());
drop policy if exists contact_update on public.contact_messages;
create policy contact_update on public.contact_messages for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- logs: admin read only (writes happen in triggers / service role)
drop policy if exists activity_logs_select on public.activity_logs;
create policy activity_logs_select on public.activity_logs for select to authenticated using (public.is_admin());
drop policy if exists error_logs_select on public.error_logs;
create policy error_logs_select on public.error_logs for select to authenticated using (public.is_admin());

-- ---------------------------------------------------------------------
-- Storage buckets + policies
-- item-images: public read (random UUID filenames), owner-folder write
-- claim-proofs: private (served via signed URLs to claimant / item owner / admin)
-- Bucket limits below mirror NEXT_PUBLIC_MAX_IMAGE_MB (default 5 MB).
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('item-images', 'item-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('claim-proofs', 'claim-proofs', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = false, file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "item images public read" on storage.objects;
create policy "item images public read" on storage.objects for select
  using (bucket_id = 'item-images');

drop policy if exists "item images owner upload" on storage.objects;
create policy "item images owner upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'item-images' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "item images owner delete" on storage.objects;
create policy "item images owner delete" on storage.objects for delete to authenticated
  using (bucket_id = 'item-images' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

drop policy if exists "claim proofs owner upload" on storage.objects;
create policy "claim proofs owner upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'claim-proofs' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "claim proofs read" on storage.objects;
create policy "claim proofs read" on storage.objects for select to authenticated
  using (
    bucket_id = 'claim-proofs' and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_admin()
      or exists (
        select 1 from public.claims c join public.items i on i.id = c.item_id
        where c.proof_path = storage.objects.name and i.user_id = auth.uid()
      )
    )
  );

-- Table grants are required in addition to RLS policies. RLS still decides
-- which rows each role can read or change.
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
