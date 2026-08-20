# Asset Tracker

Personal net worth / asset tracker. Replaces a manually-maintained Excel
sheet with a small dashboard: live-ish crypto/stock prices where available,
manual entry for everything else (bonds, cash), monthly update flow, and
history/growth charts.

## Stack

Next.js (App Router) + Tailwind + shadcn/ui (Base UI under the hood) +
Recharts, Prisma + Postgres, single-password auth via a signed cookie.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Get a Postgres database. Easiest free option: [Neon](https://neon.tech) —
   create a project, copy the connection string it gives you (any other
   Postgres works too: Supabase, Railway, a local install...).
3. Copy the env template and fill it in:
   ```bash
   cp .env.example .env
   ```
   - `DATABASE_URL` — the connection string from step 2
   - `APP_PASSWORD` — pick a password; this is single-user, there's no signup
   - `SESSION_SECRET` — a random string, e.g. `openssl rand -base64 32`
4. Create the tables and start the app:
   ```bash
   npx prisma migrate deploy
   npm run dev
   ```
5. Open `http://localhost:3000`, log in with `APP_PASSWORD`, and add your
   first asset from **Kelola aset** — the dashboard is empty until you do.

## Testing

```bash
npm run test    # unit tests for the money/allocation/P&L math (src/lib/asset-value.ts)
npm run build   # type-checks + production build
```

## Deploying

1. Push this repo to GitHub and import it on [Vercel](https://vercel.com/new).
2. Set `DATABASE_URL`, `APP_PASSWORD`, and `SESSION_SECRET` as environment
   variables on Vercel (fresh, strong values — don't reuse local dev ones).
3. Run `npx prisma migrate deploy` against the production `DATABASE_URL`
   before the first real visit (locally with `DATABASE_URL` pointed at prod,
   or as a Vercel build step).

## Using a local Postgres instead of Neon

Point `DATABASE_URL` at any Postgres, e.g. a native install:

```bash
psql -U postgres -c "CREATE DATABASE asset_tracker;"
```

then set `DATABASE_URL="postgresql://postgres@localhost:5432/asset_tracker"`
(adjust user/port as needed) and run the migrate/dev steps above. Avoid
`npx prisma dev` (Prisma's local sandbox) — it's SQLite-backed under the
hood and was flaky under this app's concurrent dashboard queries.

## Notes on price fetching

- Crypto uses CoinGecko (asset `ticker` = a CoinGecko coin id, e.g. `bitcoin`).
- Stocks/ETFs use the unofficial Yahoo Finance chart endpoint (asset
  `ticker` = e.g. `BBCA.JK`). This is unofficial and can be delayed or
  rate-limited; if a fetch fails the app falls back to the asset's last
  stored price automatically.
- Anything with `priceSource = manual` (bonds, cash, wallets) is only ever
  updated by hand on the Update bulanan page.
- The dashboard's holdings sparkline/change% uses a second, separate
  historical-price fetch (`fetchSparklines` in `src/lib/prices`) — CoinGecko
  `market_chart` for crypto, Yahoo chart `range=5d` for stocks. Manual assets
  have no ticker so they simply show no sparkline.
- Total net worth's USD figure uses a live USD/IDR rate from
  [Frankfurter](https://frankfurter.dev) (`src/lib/prices/fx.ts`).
