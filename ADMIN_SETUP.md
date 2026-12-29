# BrightNest Cleaning — secure booking admin setup

## What is included
- Private password sign-in at `/admin`; no public sign-up flow.
- Admin-only booking reads and status updates enforced by Supabase Row Level Security.
- Realtime Postgres changes refresh the admin booking list.
- Customer booking inserts remain server-side using the service-role key.

## Required Supabase setup
1. Create a dedicated Supabase project for BrightNest Cleaning. Do not reuse another app's database.
2. Run `supabase/schema.sql` in the new project's SQL editor.
3. In Supabase Authentication, invite the intended administrator and set a strong password. Do not enable public sign-ups.
4. Grant the invited user the admin role using the SQL editor, replacing the email:
   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
   where email = 'ADMIN_EMAIL';
   ```
   The user should sign out and sign in again to refresh the JWT claims.
5. Add these Vercel environment variables (Production and Preview only as appropriate):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (or compatible publishable key)
   - `SUPABASE_SERVICE_ROLE_KEY` (server-only; never prefix with NEXT_PUBLIC)
   - `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`
6. Redeploy after setting environment variables.

## Security notes
- The browser receives only the publishable/anon key. The service-role key remains server-side.
- RLS checks `app_metadata.role = admin`; users cannot grant themselves this role through profile metadata.
- Admin pages are not a security boundary by themselves; database RLS is the enforcement layer.
- Keep Supabase Auth MFA enabled for administrator accounts where practical.
