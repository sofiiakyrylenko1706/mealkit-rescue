# Day 1 checkup: Mealkit Studio

Read-only review of the store as it was handed over (tag `v0-before`).
Evidence is in this folder: `probe.mjs` and its output, Lighthouse reports, and the Supabase security advisor.

## Summary

| Area | Admitted |
|---|---|
| Attacks blocked (`audit/probe.mjs`, 7 attacks) | **0 of 7** |
| Tables with Row Level Security | **0 of 3** |
| Supabase advisor errors | 3 (RLS disabled in public) |
| Automated tests | none |
| CI | none |
| Lighthouse performance (mobile, `/`) | **53** |
| Largest Contentful Paint | **6.6 s** |
| Total Blocking Time | **1,230 ms** |
| Page weight | **8.8 MB** (8.4 MB of it images) |

## Findings, by risk

### Critical

**C1. Every order is readable by anyone.**
RLS is disabled on `orders`. With the public anon key from the page source, a logged-out visitor gets all orders with names, emails, phones and home addresses.
`supabase/migrations/20261220100000_init.sql`, `src/app/account/page.tsx` (loads every order, then filters by email in the browser).

**C2. Customers can read and edit each other's profiles.**
RLS is disabled on `profiles`. Phone numbers and addresses of every customer are one query away, and so is overwriting them.

**C3. Any customer can make themself admin.**
`profiles.is_admin` is a normal column the user can update. One `update` from the browser console opens `/admin` with the whole order book.

### High

**H1. Customers set their own price.**
Checkout inserts the order straight into the table with `total_cents` computed in the browser. The probe saved a £44.70 order at £0.01. `status` is writable too, so an order can be marked paid or refunded by the customer.
`src/app/checkout/page.tsx`

**H2. Anyone can change the menu.**
`products` has no RLS and `anon` has `UPDATE`, so prices can be rewritten by any visitor.

**H3. Protected pages are protected only in the browser.**
`/account` and `/admin` decide access in a `useEffect`. The admin page fetches all orders before the check finishes, and there is no server-side session (tokens live in `localStorage`).

### Medium

**M1. `handle_new_user()` is callable over the API.**
The `security definer` trigger function is exposed as `/rest/v1/rpc/handle_new_user` to `anon` and `authenticated`.

**M2. No tests and no CI.**
Nothing checks signup, checkout or the data rules before a deploy.

### Speed

**P1. 8.4 MB of photos on the home page.** Eight 2400 × 1800 JPEGs at quality 95, served at full size to a 400 px card, no lazy loading. LCP 6.6 s.

**P2. Everything is a client component.** Every page fetches in `useEffect` after hydration, with `moment` and the whole of `lodash` in the bundle. TBT 1.23 s.

**P3. Render-blocking font.** Google Fonts with `display=block` delays text.

## Plan

| Day | Work | Pull request |
|---|---|---|
| 2 | Lock data: RLS on every table, server-side checkout, admin role out of user reach | `fix/lock-data` |
| 3 | Fix auth: cookie sessions, server-checked `/account` and `/admin` | `fix/server-auth` |
| 4 | Add tests: unit tests for pricing, the probe as a security test, Playwright for login and checkout | `test/coverage` |
| 5 | Speed up: responsive WebP images, server components, drop moment and lodash | `perf/first-load` |
| 6 | Hand over: GitHub Actions CI, runbook, discharge report | `chore/handover` |
