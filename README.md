# GU Lost & Found 2.0

> **Find. Report. Recover.** A community-powered lost-and-found platform for Gauhati University, Guwahati, Assam.

Students, scholars, staff and visitors can report lost or found items, search and filter reports, upload photos, claim items through a verification process, and get notified about possible matches. Moderators review every report.

> This is a community initiative. It is **not** an official Gauhati University service unless the university authorises it.

---

## Features

| Area | What works |
|---|---|
| Reporting | Detailed lost and found forms, server-side validation, photo upload with preview, ID-document redaction warning |
| Search | Keyword search (item, description, category, location, colour, brand), filters (status, category, location, date, department, hostel areas), sorting, pagination, mobile filter drawer |
| Privacy | Phone and email are stored in a separate private table, never shown publicly, revealed only to the owner, admins and the claimant of an **approved** claim |
| Claims | “I believe this is mine” form with proof upload. The reporter or an admin can approve, reject or request more information. Approval marks the item **Recovered** |
| Matching | Rule-based possible-match engine (category, title words, place, date, colour) with in-app “POSSIBLE MATCH FOUND” cards and notifications |
| Messaging | “Contact Reporter” sends an in-app message without exposing contact details |
| Notifications | In-app notification centre (approved, rejected, match, claim submitted/approved/rejected, recovered, messages). Email notifications can be added later |
| Accounts | Email/password, Google sign-in, email verification, forgot/reset password, configurable allowed email domains |
| Admin | Dashboard with stats and charts, moderation queue, manage reports/users/claims, abuse reports, contact messages, analytics, error log, editable categories, locations and settings |
| Safety | Row Level Security everywhere, DB-level rate limits, optional Cloudflare Turnstile CAPTCHA, file signature checks, security headers |
| UX | Mobile-first, bottom navigation on phones, skeleton loaders, empty/error states, accessible forms, SEO metadata, sitemap and robots |

## Tech stack

Next.js 14 (App Router) · React 18 · TypeScript · Tailwind CSS · Lucide icons · Supabase (PostgreSQL, Auth, Storage) · Zod · Vercel

> The reusable UI components (button, modal, form fields, badges…) follow the shadcn/ui style but are written in-repo, so there is nothing extra to install. The Supabase access is isolated in `src/lib/supabase/*` and `src/services/*`, so Firebase could replace it later without touching the UI.

## Project structure

```
database/
  schema.sql      Tables, indexes, triggers, RLS policies, RPC functions, storage buckets
  seed.sql        Categories, campus locations, default settings (safe to re-run)
  demo_data.sql   OPTIONAL fictional demo reports
src/
  app/            Routes: (site) public + user pages, admin/(panel), admin/login, auth routes
  actions/        Server Actions (auth, items, claims, engagement, admin)
  components/     ui/, layout/, items/
  hooks/          useServerAction
  lib/            Supabase clients, validation (Zod), constants, rate limit, captcha, logger
  services/       Read queries (items, user, admin)
  types/          Shared TypeScript types
```

---

## 1. Run locally

Requirements: **Node.js 18.18+** and a free [Supabase](https://supabase.com) account.

```bash
npm install
cp .env.example .env.local     # then fill in your Supabase keys (section 2)
npm run dev
```

Open <http://localhost:3000>. Until Supabase keys are added, the site shows a “Setup needed” banner instead of crashing.

Other commands: `npm run build`, `npm start`, `npm run typecheck`, `npm run lint`.

## 2. Set up Supabase

### 2.1 Create the project and get your keys

1. Create a project at <https://supabase.com/dashboard>.
2. Go to **Project Settings → API** and copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role key** → `SUPABASE_SERVICE_ROLE_KEY` *(server only, never expose it, never commit it)*
3. Put them in `.env.local`.

### 2.2 Create the database tables

1. Supabase dashboard → **SQL Editor → New query**.
2. Paste the whole of `database/schema.sql` → **Run**. This creates all tables, security policies, triggers, functions and both storage buckets.
3. New query → paste `database/seed.sql` → **Run** (categories, campus locations, settings).
4. *Optional:* register an account in the app first, then run `database/demo_data.sql` for fictional demo reports (owned by the earliest user). Skip it in production.

For an existing project that already has the schema and seed data, run `database/report-form-update.sql` in the SQL Editor. It adds the report categories and required table grants; the row-level security policies remain in force.

### 2.3 Configure authentication

**Authentication → URL Configuration**

- **Site URL:** `http://localhost:3000` (change to your real domain when deployed)
- **Redirect URLs:** add `http://localhost:3000/auth/callback` (and later `https://YOUR-DOMAIN/auth/callback` and your Vercel preview URL if you test there)

**Authentication → Providers → Email:** keep enabled, keep **Confirm email** on.

**Google sign-in (optional):**
1. In Google Cloud Console create an OAuth client (type *Web application*).
2. Add `http://localhost:3000` to **Authorised JavaScript origins**. Add your production site origin there too when deployed.
3. Under **Authorised redirect URIs**, add the callback URL shown on Supabase's **Authentication → Providers → Google** page (usually `https://YOUR-PROJECT-REF.supabase.co/auth/v1/callback`).
4. Paste the Client ID and Secret on that Supabase Google provider page and enable Google.
5. Under **Authentication → URL Configuration → Redirect URLs**, allow `http://localhost:3000/auth/callback` and each deployed app callback URL.

**University email domain (optional):** sign in as admin → **Admin → Settings → Allowed signup email domains** (e.g. `gauhati.ac.in`). Leave empty to allow any email. The restriction is enforced in the database too, so it also covers Google sign-in. The domain is never hard-coded.

**Emails:** Supabase’s built-in mailer is rate-limited. For real use configure SMTP under **Project Settings → Authentication → SMTP**.

### 2.4 Storage

`schema.sql` creates two buckets automatically:

- `item-images` — public read (random file names), 5 MB limit, JPG/PNG/WEBP only
- `claim-proofs` — **private**, served to the claimant, item owner and admins through short-lived signed URLs

To change the maximum image size, update **both** `NEXT_PUBLIC_MAX_IMAGE_MB` in `.env.local` and the bucket limit (Storage → bucket → Edit). Also keep `serverActions.bodySizeLimit` in `next.config.mjs` above the new limit.

## 3. Create the first admin

No admin password is ever stored in the code or in env files. Choose one:

**Option A — before the admin signs up (recommended):** in the SQL editor run

```sql
update public.settings set value = '["you@example.com"]'::jsonb where key = 'first_admin_emails';
```

Then register in the app with that email. The account becomes an admin automatically (and bypasses the domain restriction so you can’t lock yourself out).

**Option B — for an existing account:**

```sql
insert into public.admin_users (user_id)
select id from auth.users where email = 'you@example.com';
```

Then open `/admin/login`. After the first admin exists, empty `first_admin_emails` again (`'[]'`).

## 4. Test the application

1. Register two accounts (use a normal and a private/incognito window). Verify the emails.
2. As user A: **Report Found Item** → “Black Wallet”, Library, upload a JPG. You should see *“Thank you for helping return a lost item.”* The report is **Pending**.
3. As admin: `/admin/moderation` → **Approve**. User A gets a notification; the item appears on the home page and in **Browse**.
4. As user B: **Report Lost Item** → “Black wallet”, Library, same date. After approval, B sees **POSSIBLE MATCH FOUND** on the dashboard.
5. As B open the found item → **Claim This Item** → fill the form. A gets a notification; A (or an admin) can **Approve / Reject / Request more info**.
6. After approval B’s **My Claims** page shows A’s contact details, and the item shows **Recovered**.
7. Try search (`black wallet`), filters, the mobile filter drawer, **Report a problem**, **Share**, **Contact Reporter**.
8. Confirm that logged-out visitors never see a phone number or email anywhere.

## 5. Deploy to Vercel

1. Push the project to GitHub. `.env.local` is git-ignored; **never commit secrets**.
2. In Vercel: **Add New → Project →** import the repo (framework: Next.js, nothing else to change).
3. **Environment Variables** — add everything from `.env.example`:
   `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SITE_URL` (your final URL, e.g. `https://lostfound.example.com`), `NEXT_PUBLIC_MAX_IMAGE_MB`, and optionally the Turnstile keys.
4. **Deploy.**
5. Back in Supabase **Authentication → URL Configuration**: set **Site URL** to your production URL and add `https://YOUR-DOMAIN/auth/callback` to **Redirect URLs**.
6. Redeploy after changing environment variables.

### Connect a custom domain

1. Vercel project → **Settings → Domains → Add** your domain.
2. At your DNS provider add what Vercel shows: an `A` record (`76.76.21.21`) for the apex domain, or a `CNAME` (`cname.vercel-dns.com`) for a sub-domain such as `lostfound`.
3. Wait for the certificate to be issued, then set `NEXT_PUBLIC_SITE_URL` to the new domain, update Supabase **Site URL / Redirect URLs**, and redeploy.

## 6. Security notes

- **Row Level Security** is enabled on every table. Public visitors only read approved/recovered reports. Users read and edit only their own data. Admin access is decided by the `admin_users` table through the `is_admin()` function.
- **Private contact data** lives in `item_contacts` (owner/admin only). The only way for others to read it is the `get_item_contact` function, which checks for an approved claim.
- **Sensitive fields are protected by triggers**: users cannot publish their own reports, change status except to *recovered/hidden*, edit protected fields, or claim their own items. Edits to approved reports go back to review.
- **Rate limits:** hard per-user limits in the database (reports per day, claims, messages, abuse reports) plus an in-memory per-IP limiter on login, sign-up, password reset and contact form. In-memory limits are per serverless instance; for stricter global limits swap `src/lib/rate-limit.ts` for Upstash Redis.
- **CAPTCHA:** set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` (free Cloudflare Turnstile) to enable it on sign-up, login, password reset and the contact form.
- **Uploads:** type, size and real file signature (magic bytes) are validated on the server; claim proofs are private.
- **Validation:** all inputs are validated again with Zod on the server. Output is escaped by React (XSS), queries are parameterised by Supabase (SQL injection), and server actions provide CSRF protection.
- **Errors:** users see friendly messages; technical details go to the `error_logs` table, visible to admins on **Admin → Reports & Analytics**.
- The service-role key bypasses RLS. It is used only in server code (`src/lib/supabase/admin.ts`, `server-only`).

## 7. Future improvements

The architecture leaves hooks for these (nothing expensive is switched on by default):

- **AI matching / image similarity / OCR / duplicate and spam detection / auto-category:** `items.ai_meta` (jsonb) stores embeddings or OCR output; `item_matches.source` already allows `'ai'`; matching lives in the single SQL function `find_matches()` and can be replaced by an embeddings service.
- **Interactive campus map:** `locations.map_x` / `map_y` are ready for a pin-drop map. No Google Maps key is needed.
- **Email notifications:** add a database webhook or Edge Function on `notifications` inserts.
- Realtime notification badge (Supabase Realtime), a threaded in-app chat, and multi-language (Assamese/Hindi) support.

---

## Verification status

- `npm run typecheck` and `npm run build` complete successfully in the current workspace.
- Live Supabase authentication, Google OAuth, email delivery and storage still depend on the settings in your Supabase and Vercel projects; verify them with the hosted environment before opening the site publicly.
- `npm run lint` currently opens Next.js's ESLint setup prompt because this repository does not include an ESLint configuration.
- The in-app rate limiter is best-effort (see Security notes).
