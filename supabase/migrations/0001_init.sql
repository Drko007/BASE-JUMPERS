-- FundiConnect core schema (Phase 1). Target: Supabase Postgres.
-- Apply with: supabase db push   (or paste into the SQL editor)
-- Conventions: snake_case columns, timestamptz everywhere, RLS on every table.

create extension if not exists "pgcrypto";
create extension if not exists postgis;

-- ---------- Enums ----------
create type user_role as enum ('customer', 'professional', 'admin');
create type skill as enum ('Electrician', 'Plumber', 'Cleaner');
create type availability as enum ('Available Now', 'Available Today', 'Available Tomorrow', 'Busy');
create type professional_status as enum ('pending', 'verified', 'rejected', 'suspended');
create type booking_status as enum ('pending', 'accepted', 'in-progress', 'completed', 'declined', 'cancelled');
create type report_status as enum ('open', 'resolved');
create type payment_status as enum ('initiated', 'pending', 'paid', 'failed', 'refunded');
create type document_kind as enum ('national_id', 'good_conduct', 'epra_licence', 'nca_card', 'other');

-- ---------- Profiles (1:1 with auth.users, phone-first) ----------
create table profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  role        user_role not null default 'customer',
  name        text not null,
  phone       text not null unique check (phone ~ '^\+254[71]\d{8}$'),
  email       text,
  avatar_url  text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ---------- Professionals ----------
create table professionals (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null unique references profiles(id) on delete cascade,
  skill               skill not null,
  status              professional_status not null default 'pending',
  bio                 text not null default '',
  hourly_rate_kes     integer not null default 0 check (hourly_rate_kes >= 0),
  years_experience    smallint not null default 0 check (years_experience >= 0),
  availability        availability not null default 'Available Today',
  location_label      text not null default 'Nairobi',      -- estate / landmark as typed
  location            geography(Point, 4326),               -- for distance search
  services_offered    text[] not null default '{}',
  portfolio_urls      text[] not null default '{}',
  rating              numeric(2,1) not null default 0,
  review_count        integer not null default 0,
  completed_jobs      integer not null default 0,
  verified_at         timestamptz,
  verified_by         uuid references profiles(id),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create index professionals_status_skill_idx on professionals(status, skill);
create index professionals_location_gix on professionals using gist(location);

-- Verification documents (private bucket "verification-docs"; only admins and the owner can read)
create table verification_documents (
  id               uuid primary key default gen_random_uuid(),
  professional_id  uuid not null references professionals(id) on delete cascade,
  kind             document_kind not null,
  storage_path     text not null,
  number           text,                -- ID / licence number, encrypted at rest by Supabase
  expires_on       date,
  uploaded_at      timestamptz not null default now()
);

-- ---------- Bookings ----------
create table bookings (
  id               uuid primary key default gen_random_uuid(),
  professional_id  uuid not null references professionals(id),
  customer_id      uuid not null references profiles(id),
  service_type     text not null,
  description      text not null,
  location_label   text not null,
  location         geography(Point, 4326),
  status           booking_status not null default 'pending',
  scheduled_at     timestamptz,
  price_kes        integer check (price_kes >= 0),
  image_urls       text[] not null default '{}',
  reviewed         boolean not null default false,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index bookings_customer_idx on bookings(customer_id, created_at desc);
create index bookings_professional_idx on bookings(professional_id, created_at desc);

-- Audit trail of every status change; drives notifications and dispute resolution.
create table booking_events (
  id          bigint generated always as identity primary key,
  booking_id  uuid not null references bookings(id) on delete cascade,
  from_status booking_status,
  to_status   booking_status not null,
  actor_id    uuid references profiles(id),
  note        text,
  created_at  timestamptz not null default now()
);

-- ---------- Reviews ----------
create table reviews (
  id               uuid primary key default gen_random_uuid(),
  booking_id       uuid not null unique references bookings(id),
  professional_id  uuid not null references professionals(id),
  customer_id      uuid not null references profiles(id),
  rating           smallint not null check (rating between 1 and 5),
  comment          text not null,
  created_at       timestamptz not null default now()
);
create index reviews_professional_idx on reviews(professional_id, created_at desc);

-- ---------- Saved professionals ----------
create table saved_professionals (
  user_id          uuid not null references profiles(id) on delete cascade,
  professional_id  uuid not null references professionals(id) on delete cascade,
  created_at       timestamptz not null default now(),
  primary key (user_id, professional_id)
);

-- ---------- Reports / disputes ----------
create table reports (
  id               uuid primary key default gen_random_uuid(),
  reporter_id      uuid not null references profiles(id),
  professional_id  uuid references professionals(id),
  booking_id       uuid references bookings(id),
  reason           text not null,
  details          text not null,
  status           report_status not null default 'open',
  resolved_by      uuid references profiles(id),
  resolved_at      timestamptz,
  created_at       timestamptz not null default now()
);

-- ---------- Payments (M-Pesa Daraja, Phase 3) ----------
create table payments (
  id                    uuid primary key default gen_random_uuid(),
  booking_id            uuid not null references bookings(id),
  payer_id              uuid not null references profiles(id),
  amount_kes            integer not null check (amount_kes > 0),
  platform_fee_kes      integer not null default 0,
  status                payment_status not null default 'initiated',
  provider              text not null default 'mpesa',
  checkout_request_id   text unique,      -- STK Push CheckoutRequestID
  merchant_request_id   text,
  mpesa_receipt         text unique,      -- e.g. QGH7XXXXXX
  phone                 text not null,
  raw_callback          jsonb,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);
create index payments_booking_idx on payments(booking_id);

create table payouts (
  id               uuid primary key default gen_random_uuid(),
  professional_id  uuid not null references professionals(id),
  payment_id       uuid not null references payments(id),
  amount_kes       integer not null check (amount_kes > 0),
  status           payment_status not null default 'initiated',
  b2c_transaction_id text unique,
  raw_result       jsonb,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- ---------- Notifications outbox (SMS / WhatsApp via Africa's Talking) ----------
create table notifications (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references profiles(id) on delete cascade,
  channel     text not null default 'sms',
  template    text not null,
  payload     jsonb not null default '{}',
  sent_at     timestamptz,
  error       text,
  created_at  timestamptz not null default now()
);

-- ---------- updated_at trigger ----------
create or replace function set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

do $$ declare t text;
begin
  foreach t in array array['profiles','professionals','bookings','payments','payouts'] loop
    execute format('create trigger %I_updated_at before update on %I for each row execute function set_updated_at()', t, t);
  end loop;
end $$;

-- ---------- Rating maintenance ----------
create or replace function refresh_professional_rating() returns trigger language plpgsql as $$
begin
  update professionals p set
    rating = coalesce((select round(avg(rating)::numeric, 1) from reviews where professional_id = p.id), 0),
    review_count = (select count(*) from reviews where professional_id = p.id)
  where p.id = coalesce(new.professional_id, old.professional_id);
  return null;
end $$;
create trigger reviews_refresh_rating after insert or update or delete on reviews
  for each row execute function refresh_professional_rating();

-- ---------- Row Level Security ----------
alter table profiles enable row level security;
alter table professionals enable row level security;
alter table verification_documents enable row level security;
alter table bookings enable row level security;
alter table booking_events enable row level security;
alter table reviews enable row level security;
alter table saved_professionals enable row level security;
alter table reports enable row level security;
alter table payments enable row level security;
alter table payouts enable row level security;
alter table notifications enable row level security;

create or replace function is_admin() returns boolean language sql stable as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin')
$$;

create or replace function my_professional_id() returns uuid language sql stable as $$
  select id from professionals where user_id = auth.uid()
$$;

-- profiles: read own, admins read all; users update own non-role fields.
create policy profiles_select on profiles for select using (id = auth.uid() or is_admin());
create policy profiles_update on profiles for update using (id = auth.uid()) with check (id = auth.uid() and role = (select role from profiles where id = auth.uid()));

-- professionals: verified are public; owners and admins see everything.
create policy professionals_public_select on professionals for select
  using (status = 'verified' or user_id = auth.uid() or is_admin());
create policy professionals_owner_update on professionals for update
  using (user_id = auth.uid()) with check (user_id = auth.uid() and status = (select status from professionals where user_id = auth.uid()));
create policy professionals_admin_all on professionals for all using (is_admin());

create policy verification_docs_owner on verification_documents for all
  using (professional_id = my_professional_id() or is_admin());

-- bookings: only the two parties and admins.
create policy bookings_parties_select on bookings for select
  using (customer_id = auth.uid() or professional_id = my_professional_id() or is_admin());
create policy bookings_customer_insert on bookings for insert
  with check (customer_id = auth.uid());
-- Status transitions go through the RPC below, so no generic UPDATE policy for users.
create policy bookings_admin_update on bookings for update using (is_admin());

create policy booking_events_parties on booking_events for select
  using (exists (select 1 from bookings b where b.id = booking_id
                 and (b.customer_id = auth.uid() or b.professional_id = my_professional_id() or is_admin())));

create policy reviews_public_select on reviews for select using (true);
create policy reviews_customer_insert on reviews for insert
  with check (customer_id = auth.uid()
              and exists (select 1 from bookings b where b.id = booking_id and b.customer_id = auth.uid() and b.status = 'completed'));

create policy saved_owner on saved_professionals for all using (user_id = auth.uid());

create policy reports_insert on reports for insert with check (reporter_id = auth.uid());
create policy reports_select on reports for select using (reporter_id = auth.uid() or is_admin());
create policy reports_admin_update on reports for update using (is_admin());

create policy payments_parties on payments for select
  using (payer_id = auth.uid() or is_admin()
         or exists (select 1 from bookings b where b.id = booking_id and b.professional_id = my_professional_id()));
create policy payouts_owner on payouts for select using (professional_id = my_professional_id() or is_admin());
create policy notifications_owner on notifications for select using (user_id = auth.uid() or is_admin());

-- ---------- Booking state machine (single entry point for status changes) ----------
create or replace function set_booking_status(p_booking_id uuid, p_status booking_status, p_price_kes integer default null, p_note text default null)
returns bookings language plpgsql security definer as $$
declare
  b bookings;
  allowed boolean;
  is_customer boolean;
  is_pro boolean;
begin
  select * into b from bookings where id = p_booking_id for update;
  if not found then raise exception 'booking not found' using errcode = 'P0002'; end if;

  is_customer := b.customer_id = auth.uid();
  is_pro := b.professional_id = my_professional_id();
  if not (is_customer or is_pro or is_admin()) then raise exception 'forbidden' using errcode = '42501'; end if;

  allowed := case b.status
    when 'pending'     then p_status in ('accepted','declined','cancelled')
    when 'accepted'    then p_status in ('in-progress','completed','cancelled')
    when 'in-progress' then p_status in ('completed','cancelled')
    else false end;
  if not allowed then raise exception 'cannot move % booking to %', b.status, p_status using errcode = 'P0001'; end if;

  -- Customers may only cancel; professionals may not cancel on behalf of the customer once accepted.
  if is_customer and not is_admin() and p_status <> 'cancelled' then raise exception 'forbidden' using errcode = '42501'; end if;
  if is_pro and not is_admin() and p_status = 'cancelled' and b.status <> 'pending' then raise exception 'forbidden' using errcode = '42501'; end if;

  update bookings set status = p_status, price_kes = coalesce(p_price_kes, price_kes) where id = p_booking_id returning * into b;
  insert into booking_events(booking_id, from_status, to_status, actor_id, note) values (p_booking_id, b.status, p_status, auth.uid(), p_note);
  if p_status = 'completed' then update professionals set completed_jobs = completed_jobs + 1 where id = b.professional_id; end if;
  return b;
end $$;

-- ---------- Distance search ----------
create or replace function search_professionals(p_lat double precision, p_lng double precision, p_skill skill default null, p_radius_km double precision default 15)
returns table (professional_id uuid, distance_km double precision) language sql stable as $$
  select id, st_distance(location, st_setsrid(st_makepoint(p_lng, p_lat), 4326)::geography) / 1000
  from professionals
  where status = 'verified'
    and (p_skill is null or skill = p_skill)
    and location is not null
    and st_dwithin(location, st_setsrid(st_makepoint(p_lng, p_lat), 4326)::geography, p_radius_km * 1000)
  order by 2
$$;
