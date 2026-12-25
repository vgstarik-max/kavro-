# Kavro Agency

Premium one-page site for Kavro Agency, built with React and Vite.

## Run locally

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm start
```

The contact form posts to `/api/contact`. Copy `.env.example` to `.env`, add a Resend API key and a verified sender domain, then deploy the Vite output plus `api/contact.js` to Vercel or another serverless host. Locally, `server.mjs` accepts the same endpoint and logs submissions when no key is configured.

## Auth and admin setup

1. Create a Supabase project and run [`supabase/schema.sql`](supabase/schema.sql) in the SQL Editor.
2. In Supabase Auth, enable Google provider and add the deployed site URL plus `http://localhost:5173` to the redirect allow-list.
3. Copy the Supabase URL and anon key to both `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` and the server-side `SUPABASE_URL` / `SUPABASE_ANON_KEY` variables. Keep `SUPABASE_SERVICE_ROLE_KEY` server-only; it is required by `/api/models` for admin model CRUD.
4. Set `RESEND_API_KEY` and a verified `RESEND_FROM` sender. Contact submissions are stored in Supabase and emailed to `kavroagency21@gmail.com`.

Google sign-in creates a member profile automatically. The `kavroagency21@gmail.com` account is promoted to admin by the database trigger and can open `/admin`. From the admin inbox, use `Manage models` to add, edit, hide, or delete model profiles. Model photos are added through a hosted image URL and the public roster reads active rows from `public.models`.

For Google OAuth, add `https://YOUR_DOMAIN/admin`, `https://YOUR_DOMAIN/?auth=account`, and `https://YOUR_DOMAIN/?auth=contact` to Supabase's redirect allow-list. Google Cloud's authorized redirect URI remains `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`.

Contact messages require an authenticated Supabase session. The browser sends the session access token; the API verifies it with Supabase Auth and uses the verified account email as `reply_to`. The form never accepts a sender email from the browser.

To diagnose the email deployment without sending a message, open `/api/email-status` on the deployed site. It reports whether the Resend key is present and valid and whether the configured sender domain is verified.
