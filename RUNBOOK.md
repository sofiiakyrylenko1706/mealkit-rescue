# Runbook

How to run, test, deploy and look after Mealkit Studio.

## Local

```
npm ci
cp .env.example .env.local     # Supabase URL + anon/publishable key
npm run dev                    # http://localhost:3000
```

Demo accounts (password `mealkit-demo`): `ana@mealkit.test`, `ben@mealkit.test` (customers), `sam@mealkit.test` (staff, can open `/admin`).

## Tests

| Command | What runs | Needs |
|---|---|---|
| `npm test` | Vitest unit tests + the security probe (`audit/probe.mjs`) | `.env.local` for the probe; it is skipped without it |
| `npm run test:e2e` | Playwright against a production build (`npm run build` first) | `.env.local`; set `PW_CHANNEL=chrome` to use installed Chrome |
| `npm run probe` | Only the attack probe, with readable output | `.env.local` |
| `npm run lint && npm run typecheck` | ESLint and TypeScript | |

CI (`.github/workflows/ci.yml`) runs all of it on every pull request and on `main`. A failing probe, test or type error blocks the merge. CI needs two repository secrets: `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

The probe and the checkout test run against the real project. The probe undoes anything that gets through; the checkout test leaves one small order on Ana's account per run.

## Database changes

1. Add a file in `supabase/migrations/` named `YYYYMMDDHHMMSS_what.sql`.
2. Every new table: `enable row level security`, `revoke all ... from anon, authenticated`, then grant and write policies for exactly what the app needs.
3. Never let the browser send a price, total, status or role. Put that logic in a `security definer` function with `set search_path = ''` (see `place_order`).
4. Run `npm run probe` and the Supabase security advisor before merging.

Staff are made in the Supabase dashboard (`profiles.is_admin = true`). Users cannot write that column.

## Deploy (Cloudflare Workers)

```
npx cf auth login              # browser sign-in, token lasts a few hours
npm run build:worker           # vinext build into dist/
npm run deploy
```

Worker name `mealkit-studio`. `NEXT_PUBLIC_*` values are read at build time from `.env.local`.
Preview the Workers build locally with `npm run preview:worker` (port 4173) and point Playwright at it with `BASE_URL=http://localhost:4173 npm run test:e2e`.

## Images

Originals live in `assets/originals/` and are never served. After adding or changing one, run `node scripts/optimize-images.mjs` to make the 480/800/1200 px WebP files in `public/images/`. The `image` column keeps the original path; `ProductImage` swaps in the right WebP.

## Performance budget

Measure with `node audit/measure.mjs http://localhost:3000/ audit/after 5` against `npm run build && npm start`.
Keep the home page at Lighthouse mobile ≥ 80, LCP ≤ 2.5 s and page weight ≤ 500 KB. A drop usually means a full-size image or a new client-side library.

## When something breaks

| Symptom | First check |
|---|---|
| Pages empty, "permission denied" in logs | A new table or column without a grant/policy. Compare with `20261221090000_lock_data.sql`. |
| Checkout says "Unknown product or invalid quantity" | A slug in the cart no longer exists (old `localStorage` cart). Clearing the cart fixes it. |
| Logged in but `/account` redirects to `/login` | Cookies blocked, or the Supabase URL in `.env.local` differs from the one the session came from. |
| Deploy says unauthorised | Run `npx cf auth login` again. |
