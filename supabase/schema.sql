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

-- No public policies: visitors submit through the server route using the
-- server-only service role key. Never expose that key to the browser.
revoke all on public.booking_requests from anon, authenticated;
grant all on public.booking_requests to service_role;

create index if not exists booking_requests_created_at_idx
  on public.booking_requests (created_at desc);
create index if not exists booking_requests_status_idx
  on public.booking_requests (status);

-- Location fields for booking map pin selections.
alter table public.booking_requests
  add column if not exists latitude double precision,
  add column if not exists longitude double precision,
  add column if not exists location_details text not null default '';

alter table public.booking_requests
  drop constraint if exists booking_requests_coordinates_valid;

alter table public.booking_requests
  add constraint booking_requests_coordinates_valid
  check (
    (latitude is null and longitude is null) or
    (latitude between -90 and 90 and longitude between -180 and 180)
  );


-- Worldwide provider-submitted service prices. New submissions remain pending
-- until reviewed and approved by an administrator.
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
  currency char(3) not null,
  price numeric(12,2) not null check (price > 0),
  price_unit text not null check (price_unit in ('per hour','per visit','per room','per square metre','per square foot','per day','custom')),
  notes text not null default '' check (char_length(notes) <= 1000),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);

alter table public.service_price_submissions enable row level security;
revoke all on public.service_price_submissions from anon, authenticated;
grant all on public.service_price_submissions to service_role;
create index if not exists service_price_public_lookup_idx
  on public.service_price_submissions (status, country, city_town, service);


-- Admin-only booking access. The role is stored in app_metadata, which
-- customers cannot edit themselves. Never use user_metadata for authorisation.
grant select, update on public.booking_requests to authenticated;

drop policy if exists "Admins can read bookings" on public.booking_requests;
create policy "Admins can read bookings"
  on public.booking_requests for select
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins can update bookings" on public.booking_requests;
create policy "Admins can update bookings"
  on public.booking_requests for update
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Enable realtime delivery for the admin dashboard, without exposing rows
-- to unauthorised users; Realtime still applies the table's RLS policies.
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'booking_requests'
  ) then
    alter publication supabase_realtime add table public.booking_requests;
  end if;
end $$;
