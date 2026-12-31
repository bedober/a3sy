# BrightNest Cleaning — secure booking admin setup

## Included
- Private password sign-in at `/admin`; there is no public sign-up flow.
- Admin-only booking and price-review access enforced by Supabase Row Level Security.
- Realtime booking updates in the admin dashboard.
- Public booking and price submissions use the publishable/anon key with restrictive RLS policies; no service-role key is needed by the web app.

## Setup
1. Use the dedicated Supabase project for BrightNest Cleaning.
2. Apply `supabase/schema.sql` to a fresh project, or apply only the relevant idempotent policies and grants when updating an existing database.
3. Invite the intended administrator in Supabase Authentication and set a strong password. Keep public sign-ups disabled.
4. Grant that account the admin role in the SQL editor, replacing the intended email:
   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
   where email = 'ADMIN_EMAIL';
   ```
   The administrator must sign out and sign in again to refresh JWT claims.
5. Configure these Vercel variables for the environments you deploy:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (or compatible publishable key)
6. Redeploy after changing environment variables.

## Security
- Never expose a Supabase service-role or secret key in browser code or `NEXT_PUBLIC_*` variables.
- Public users can submit bookings and pending prices only; they cannot read bookings or approve prices.
- Only users with `app_metadata.role = admin` can read bookings, review all price submissions, or change statuses.
- Authorization uses `app_metadata`, not user-editable `user_metadata`.
- Enable MFA for administrator accounts where practical.
