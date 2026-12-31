create extension if not exists pgcrypto;

create table if not exists public.booking_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 254),
  phone text not null default '',
  service text not null check (service in (
    'Regular home cleaning', 'Deep cleaning', 'Office cleaning',
    'Move-in / move-out', 'Carpet & upholstery', 'Window cleaning'
  )),
  preferred_date date,
  message text not null default '',
  status text not null default 'new' check (status in ('new', 'contacted', 'quoted', 'booked', 'closed')),
  created_at timestamptz not null default now()
);

alter table public.booking_requests enable row level security;

-- Booking requests are inserted through the public booking API. The API uses
-- the publishable/anon key, and RLS restricts inserts to validated request data.
grant insert on public.booking_requests to anon, authenticated;
grant select, update on public.booking_requests to authenticated;
grant all on public.booking_requests to service_role;

create index if not exists booking_requests_created_at_idx
  on public.booking_requests (created_at desc);
create index if not exists booking_requests_status_idx
  on public.booking_requests (status);

alter table public.booking_requests
  add column if not exists latitude double precision,
  add column if not exists longitude double precision,
  add column if not exists location_details text not null default '',
  add column if not exists frequency text not null default 'one_time';

alter table public.booking_requests
  drop constraint if exists booking_requests_coordinates_valid;
alter table public.booking_requests
  add constraint booking_requests_coordinates_valid
  check (
    (latitude is null and longitude is null) or
    (latitude between -90 and 90 and longitude between -180 and 180)
  );

-- Provider-submitted prices stay pending until an administrator approves them.
create table if not exists public.service_price_submissions (
  id uuid primary key default gen_random_uuid(),
  provider_name text not null check (char_length(provider_name) between 1 and 120),
  contact text not null default '' check (char_length(contact) <= 120),
  service text not null check (service in (
    'Regular home cleaning', 'Deep cleaning', 'Office cleaning',
    'Move-in / move-out', 'Carpet & upholstery', 'Window cleaning'
  )),
  country text not null check (char_length(country) between 2 and 100),
  city_town text not null default '' check (char_length(city_town) <= 120),
  district_ward text not null default '' check (char_length(district_ward) <= 120),
  currency char(3) not null check (currency ~ '^[A-Z]{3}$'),
  price numeric(12,2) not null check (price > 0),
  price_unit text not null check (price_unit in ('per hour','per visit','per room','per square metre','per square foot','per day','custom')),
  notes text not null default '' check (char_length(notes) <= 1000),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);

alter table public.service_price_submissions enable row level security;
grant select, insert on public.service_price_submissions to anon, authenticated;
grant select, update on public.service_price_submissions to authenticated;
grant all on public.service_price_submissions to service_role;

create index if not exists service_price_public_lookup_idx
  on public.service_price_submissions (status, country, city_town, service);

drop policy if exists "Visitors can submit booking requests" on public.booking_requests;
create policy "Visitors can submit booking requests"
  on public.booking_requests for insert to anon, authenticated
  with check (
    char_length(name) between 1 and 120
    and char_length(email) between 3 and 254
    and service in (
      'Regular home cleaning', 'Deep cleaning', 'Office cleaning',
      'Move-in / move-out', 'Carpet & upholstery', 'Window cleaning'
    )
    and (latitude is null or latitude between -90 and 90)
    and (longitude is null or longitude between -180 and 180)
    and frequency in ('one_time','weekly','monthly','quarterly')
  );

drop policy if exists "Admins can read bookings" on public.booking_requests;
create policy "Admins can read bookings"
  on public.booking_requests for select to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins can update bookings" on public.booking_requests;
create policy "Admins can update bookings"
  on public.booking_requests for update to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Public can view approved service prices" on public.service_price_submissions;
create policy "Public can view approved service prices"
  on public.service_price_submissions for select to anon, authenticated
  using (status = 'approved');

drop policy if exists "Visitors can submit service prices" on public.service_price_submissions;
create policy "Visitors can submit service prices"
  on public.service_price_submissions for insert to anon, authenticated
  with check (
    status = 'pending'
    and char_length(provider_name) between 1 and 120
    and char_length(country) between 2 and 100
    and currency ~ '^[A-Z]{3}$'
    and price > 0
    and service in (
      'Regular home cleaning', 'Deep cleaning', 'Office cleaning',
      'Move-in / move-out', 'Carpet & upholstery', 'Window cleaning'
    )
    and price_unit in ('per hour','per visit','per room','per square metre','per square foot','per day','custom')
  );

drop policy if exists "Admins can review service price submissions" on public.service_price_submissions;
create policy "Admins can review service price submissions"
  on public.service_price_submissions for select to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins can update service price submissions" on public.service_price_submissions;
create policy "Admins can update service price submissions"
  on public.service_price_submissions for update to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Enable realtime booking updates for the administrator dashboard.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'booking_requests'
  ) then
    alter publication supabase_realtime add table public.booking_requests;
  end if;
end $$;
