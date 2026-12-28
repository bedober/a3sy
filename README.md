# BrightNest Cleaning

A responsive cleaning-service marketing and booking website built with Next.js, TypeScript, Tailwind CSS and Supabase.

## Included
- Responsive landing page and service catalogue
- Quote / booking request form
- Server-side Supabase insert (service-role key is never sent to the browser)
- Database schema with row-level security enabled
- Basic SEO metadata and Open Graph tags

## Local setup
1. Install Node.js 20.9 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Add the Supabase project URL and server-only service role key.
5. Run the SQL in `supabase/schema.sql` in the Supabase SQL editor.
6. Run `npm run dev` and open http://localhost:3000.

## Environment variables
- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (reserved for future public client features)
- `SUPABASE_SERVICE_ROLE_KEY` (server only; never use a NEXT_PUBLIC_ prefix)

## Before launch
Replace the temporary BrightNest name, service area, contact email, phone, and business details with verified information. Add the Supabase environment variables in Vercel before enabling bookings. Add an authenticated admin workflow before exposing booking records to staff.
