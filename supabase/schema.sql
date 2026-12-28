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
