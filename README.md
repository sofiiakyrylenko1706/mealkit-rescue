# Mealkit Studio: a Vibe-Code Rescue case study

A meal-kit store built over a weekend with an AI editor (Next.js + Supabase), then taken to production in six working days.
The history is the case study: `v0-before` is the app as it was handed over, and each day's work is one reviewed pull request.

**Live demo:** https://mealkit-studio.portfolio-sk.workers.dev
Demo login: `ana@mealkit.test` / `mealkit-demo` (customer), `sam@mealkit.test` / `mealkit-demo` (staff, opens `/admin`).
All people, addresses and orders are made up.

## Results

| Check | Before | After |
|---|---|---|
| Attacks blocked (`audit/probe.mjs`) | 0 of 7 | **7 of 7** |
| Tables with Row Level Security | 0 of 3 | **3 of 3** |
| Automated tests | none | **22** (unit, security, end-to-end) |
| Lighthouse performance, mobile | 55 | **84** |
| Largest Contentful Paint | 6.57 s | **1.09 s** |
| Home page weight | 8.8 MB | **0.33 MB** |

Full write-up: [checkup](audit/CHECKUP.md) · [discharge report](audit/REPORT.md) · [runbook](RUNBOOK.md)

## The six days

| Day | Work | PR |
|---|---|---|
| 1 | Checkup: findings, attack probe, Lighthouse baseline | [`audit/`](audit/CHECKUP.md) |
| 2 | Lock data: RLS on every table, prices decided by the database | [#1](https://github.com/sofiiakyrylenko1706/mealkit-rescue/pull/1) |
| 3 | Server-side auth with cookie sessions | [#2](https://github.com/sofiiakyrylenko1706/mealkit-rescue/pull/2) |
| 4 | Unit, security and Playwright tests | [#3](https://github.com/sofiiakyrylenko1706/mealkit-rescue/pull/3) |
| 5 | Speed: WebP images, server components, lighter bundle | [#4](https://github.com/sofiiakyrylenko1706/mealkit-rescue/pull/4) |
| 6 | CI, Cloudflare Workers deploy, runbook, report | [#5](https://github.com/sofiiakyrylenko1706/mealkit-rescue/pull/5) |

Compare any day with the start: `git diff v0-before main -- supabase/`.

## Run it

```
npm ci
cp .env.example .env.local   # your Supabase URL and anon key
npm run dev
```

Database: apply `supabase/migrations/*.sql` in order, then `supabase/seed.sql`. More in [RUNBOOK.md](RUNBOOK.md).

Stack: Next.js 16, React 19, Supabase (Postgres RLS, Auth), Vitest, Playwright, GitHub Actions, Cloudflare Workers (vinext).
