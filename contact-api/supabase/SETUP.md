# Supabase contact dashboard setup

This dashboard is for portfolio inquiries only. Blogger remains the publishing platform for PU Computer Engineering Notes.

## 1. Create the database tables

1. Open the Supabase project dashboard.
2. Open **SQL Editor**.
3. Run the complete SQL in `contact-api/supabase/schema.sql`.
4. Confirm that `contact_inquiries` and `contact_admins` exist.

Row Level Security is enabled. Browser users cannot insert inquiries. The Cloudflare Worker uses the service-role key for inserts. Authenticated users can read and update inquiries only after their Supabase user ID is added to `contact_admins`.

## 2. Create the administrator login

1. Open **Authentication → Users** in Supabase.
2. Create an administrator user using an email address you control.
3. Copy that user's UUID from the Users list.
4. In SQL Editor, run this statement with the actual UUID:

```sql
insert into public.contact_admins (user_id)
values ('PASTE_AUTH_USER_UUID_HERE')
on conflict (user_id) do nothing;
```

Do not publish the UUID or password. Do not enable public sign-up for this dashboard.

## 3. Configure the dashboard

Edit `admin/index.html` and replace:
- `https://YOUR_PROJECT_REF.supabase.co` with the Supabase Project URL.
- `YOUR_SUPABASE_ANON_KEY` with the project's publishable/anon key.

The anon key is intended for browser use, but the database remains protected by RLS. Never put the service-role key in this file.

After GitHub Pages deploys, open:

`https://ishworgupta.com.np/admin/`

Sign in using the administrator account created in step 2.

## 4. Configure Cloudflare Worker storage

In Cloudflare Dashboard, open Workers & Pages → `ishwor-portfolio-contact-api` → Settings → Variables and Secrets.

Keep the existing `GAS_WEB_APP_URL` secret unchanged. Add:

- `SUPABASE_URL` as a plain-text variable, using the Supabase Project URL.
- `SUPABASE_SERVICE_ROLE_KEY` as an encrypted secret, using the service-role key from Supabase API settings.

Deploy the updated `contact-api/worker.js` source after preserving the existing `GAS_WEB_APP_URL` secret. Never add the service-role key to GitHub, frontend JavaScript, Blogger, or a message.

## 5. Test before using it

1. Open the portfolio contact form.
2. Request an OTP and verify the email address.
3. Submit a test inquiry.
4. Confirm that the owner email arrives.
5. Sign in at `/admin/` and confirm that the inquiry appears.
6. Change its status to **read**, then refresh and confirm the status remains.

If email arrives but the inquiry does not appear, check the Worker logs and confirm that the Supabase URL, service-role secret, and SQL schema are correct.

## Current implementation boundary

The SQL schema, protected dashboard page, and optional Worker database-write code are in this repository. Supabase project credentials are not stored here. The database archive becomes active only after the project URL, service-role secret, dashboard public configuration, SQL schema, and updated Worker deployment are configured.

The existing email OTP and contact-delivery flow remains the primary delivery path. Database archiving is an additional feature and should not prevent a successfully delivered email from being reported as delivered.
