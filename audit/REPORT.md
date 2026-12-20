# Discharge report: Mealkit Studio

Six working days, five pull requests, from `v0-before` to `main`.

## Before and after

| Check | Admitted (`v0-before`) | Discharged (`main`) |
|---|---|---|
| Attacks blocked (`audit/probe.mjs`) | 0 of 7 | **7 of 7** |
| Tables with Row Level Security | 0 of 3 | **3 of 3** |
| Supabase security advisor errors | 3 | **0** |
| Server-checked protected pages | 0 of 2 | **2 of 2** |
| Automated tests | none | **17 unit/security + 5 end-to-end** |
| CI that blocks a bad merge | no | **yes** |
| Lighthouse performance, mobile (median of 5) | 55 | **84** |
| Largest Contentful Paint | 6.57 s | **1.09 s** |
| Total Blocking Time | 985 ms | **626 ms** |
| Home page weight | 8,812 KB | **333 KB** |

Lighthouse: `audit/before/summary.json`, `audit/after/summary.json`. Probe output: `audit/before/probe.txt`; on `main`, `npm run probe` prints `7 of 7 attacks blocked`.

## What was done

| Day | Pull request | Result |
|---|---|---|
| 1 | Checkup (`audit/CHECKUP.md`) | 11 findings, 3 critical |
| 2 | [#1 Lock data](https://github.com/sofiiakyrylenko1706/mealkit-rescue/pull/1) | RLS everywhere, prices decided by the database, admin flag out of reach |
| 3 | [#2 Server-side auth](https://github.com/sofiiakyrylenko1706/mealkit-rescue/pull/2) | cookie sessions, `/account` and `/admin` checked before render, 404 for non-staff |
| 4 | [#3 Tests](https://github.com/sofiiakyrylenko1706/mealkit-rescue/pull/3) | unit, security and Playwright suites |
| 5 | [#4 Speed](https://github.com/sofiiakyrylenko1706/mealkit-rescue/pull/4) | WebP with `srcset`, server components, moment and lodash removed |
| 6 | [#5 Handover](https://github.com/sofiiakyrylenko1706/mealkit-rescue/pull/5) | CI, Cloudflare Workers deploy, runbook, this report |

## What to build next, in order of risk

1. **Real payments.** Checkout marks orders `paid` without taking money. Add Stripe Checkout and set `paid` only from a verified webhook.
2. **Leaked-password protection and email confirmation.** Both are Supabase Auth settings (the first needs the Pro plan). Turn on email confirmation once there is a custom SMTP sender.
3. **Rate limits on signup and `place_order`.** Today a script could create many guest orders. Cloudflare rate limiting rules or a per-email limit in the function.
4. **Error monitoring.** Sentry or Cloudflare Workers Logs with alerts, so failures reach you before customers do.
5. **Backups you have restored once.** Daily backups come with Supabase Pro; on the free plan, schedule `supabase db dump`.
6. **Separate test database.** CI and the probe use the live project. A Supabase branch or a second free project keeps test orders out of the real one.

## Handover notes

- Everything you need to run, test and deploy is in `RUNBOOK.md`.
- Keep merging through pull requests: CI runs the attack probe, so a migration that opens a table back up fails before it ships.
- Demo accounts and sample data are in `supabase/seed.sql`. Replace them before real customers arrive.
