# MeetLoop

Marketing site and application for meeting notes, scheduling, lead routing, conversation intelligence, revenue intelligence and agents.
Next.js 16, TypeScript, Tailwind 4, Supabase, Gemini, Stripe payment links.

## Local setup
1. Create a **new** Supabase project and run [`supabase/schema.sql`](supabase/schema.sql) once in the SQL editor. The script is for an empty database, not a migration.
2. Supabase → Authentication → URL configuration: set the Site URL, and add `https://your-domain/auth/callback` and `http://localhost:3000/auth/callback` to the redirect URLs.
3. Copy `.env.example` to `.env.local` and fill it in.
4. `npm install`, then `npm run dev`.

`npm test` checks the business logic and runs the schema (workspace isolation, booking, metering) on an in-process Postgres. `npm run typecheck` and `npm run build` check the app.

## Environment variables
| Name | Where it is used |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Links in emails, booking pages and metadata |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser and server |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only: metering, public booking, webhooks, forms |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Server only: all AI features |
| `STRIPE_WEBHOOK_SECRET` | Server only: confirms payments |
| `NEXT_PUBLIC_STRIPE_LINK_STARTER`, `NEXT_PUBLIC_STRIPE_LINK_PRO` | $47 and $57 payment links |

## Deploying to Hostinger
1. hPanel → Websites → Create site → **Web App** → Import Git repository → this repo, branch `main`.
2. Framework preset **Next.js**, Node **22.x**, install `npm install`, build `npm run build` (uses Webpack: Hostinger cannot load the native compiler Turbopack needs), start `npm start`.
3. Add every variable from `.env.example` **before the first build**. `NEXT_PUBLIC_*` values are baked in at build time, so redeploy after changing them.
4. Connect the domain to the web app in hPanel and enable SSL. Set `NEXT_PUBLIC_SITE_URL` to `https://your-domain` and redeploy.
5. Update the Supabase Site URL and redirect URLs to the domain.

The app needs a Node.js server (server rendering, server actions, route handlers and request middleware), so static-only hosting will not work. Check that your Hostinger plan includes Node.js Web Apps.

## Payments
The payment links are matched to plans by amount: $47 Starter, $57 Pro. Nothing is unlocked by returning from checkout.

In Stripe, add a webhook to `https://your-domain/api/stripe/webhook` with events `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `customer.subscription.deleted`, `invoice.paid`, `invoice.payment_failed`, and put its signing secret in `STRIPE_WEBHOOK_SECRET`. Confirm both links are recurring monthly prices. The supplied links are **test mode**.

Manual activation (SQL editor):

```sql
update subscriptions set plan = 'pro', status = 'active' where org_id = '<workspace id>';
```

Form submissions (contact, demo) are stored in the `lead_requests` table. No email is sent.

## Before launch
- Have the legal pages reviewed and add your company details.
- Have someone check the trade-dress risk: the layout closely follows a competitor's site.
- Re-check the competitor descriptions in `src/content/compare.ts`.
- Turn on email confirmation in Supabase and configure your own SMTP.
- Add rate limiting on the public forms and booking pages if they attract abuse.

See [`docs/AUDIT.md`](docs/AUDIT.md) for the reference audit and the deliberate differences from it.
