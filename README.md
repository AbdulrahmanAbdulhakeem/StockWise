# Stockwise

Stockwise is a full-stack inventory and sales management dashboard for small retail businesses. It tracks products, stock levels, sales, inventory movements, and revenue in one place, backed by PostgreSQL (Neon) with email/password authentication via Better Auth.

## Try the Live Demo

You can explore every feature right away using the shared demo account:

| Field | Value |
| --- | --- |
| **Email** | `demo@stockwise.app` |
| **Password** | `StockwiseDemo2026!` |

Open the deployed app (or run the project locally and visit [http://localhost:3000](http://localhost:3000)), then sign in with the credentials above.

> 🙏 **Please do not delete, archive, or change the password of the demo account (`demo@stockwise.app`) or its `Stockwise Demo Store` business.** It is shared so other people can log in and test the app too. If you want to experiment freely, create your own account from the **Register** page instead.
>
> The demo account contains sample data only (18 products, 6 categories, 12 sales, 55 stock movements, low-stock alerts, and a 7-day revenue trend). Please do not enter real or sensitive business data into it.

## What Stockwise Can Do

### Dashboard (`/`)
- Live overview with 6 KPI cards: total products, inventory value (at selling prices), total revenue, total sales, today's sales with day-over-day growth, and low/out-of-stock counts
- 7-day revenue and transaction chart
- Recent sales, low-stock products, and recent inventory movement panels
- **Add product** button that opens a modal, creates the product through `POST /api/products`, records its opening stock movement, and immediately refreshes all dashboard figures

### Products (`/product`, `/products`)
- Product catalogue with search, category filtering, and stock summaries
- Add products with name, unique SKU, category, description, NGN price, quantity, and low-stock threshold
- View product details, edit products, and archive/unarchive them
- Category management through `/api/categories`

### Sales (`/sales`)
- Record sales with multiple line items, quantities, unit prices, subtotal, 7.5% VAT, total, payment method, and status
- Automatically deduct stock and create `OUT / SALE` inventory movements (with stock-availability checks)
- Refund sales, restoring stock and creating `IN / RETURN` movements
- Sales history, payment-method breakdown, and top-selling products

### Inventory (`/inventory`)
- Stock summary, units on hand, and valuation
- Low-stock alerts based on each product's threshold
- Manual stock adjustments (`IN` / `OUT` with reasons such as `RESTOCK`, `ADJUSTMENT`, `FAULTY`, `MISSING`, `RETURN`) and movement history

### Reports (`/reports`)
- Flexible date ranges (Today, Last 7 days, Last 30 days, Custom) with period-over-period revenue growth
- Revenue chart, top products, and inventory valuation report

### Settings (`/settings`)
- Profile, business details (name, currency, VAT), preferences, notification settings, and security

### Accounts & UI
- Email/password sign-up and sign-in with Better Auth, protected routes, and per-user business isolation
- Light/dark theme toggle (persisted in `localStorage`)
- Responsive sidebar/navigation shell with toast-style validation feedback

## Tech Stack

- **Framework:** Next.js 16.5 (App Router, Cache Components, Turbopack), React 19, TypeScript
- **UI:** Tailwind CSS 4, Base UI, Lucide icons, React Hook Form + Zod validation
- **Database:** PostgreSQL via Prisma 7 with `@prisma/adapter-pg`; Neon pooled connection for runtime queries and direct (unpooled) connection for migrations
- **Auth:** Better Auth 1.7 with `@better-auth/prisma-adapter`
- **Package manager:** pnpm

## Getting Started Locally

**Prerequisites:** Node.js 20+, pnpm, and a PostgreSQL database (a [Neon](https://neon.tech) branch works well).

1. Install dependencies (`postinstall` generates the Prisma Client automatically):

   ```bash
   pnpm install
   ```

2. Create a `.env` file at the project root:

   ```env
   DATABASE_URL="postgresql://<user>:<password>@<endpoint>-pooler.<region>.aws.neon.tech/neondb?sslmode=require"
   DATABASE_URL_UNPOOLED="postgresql://<user>:<password>@<endpoint>.<region>.aws.neon.tech/neondb?sslmode=require"
   BETTER_AUTH_URL="http://localhost:3000"
   BETTER_AUTH_SECRET="replace-with-a-long-random-secret"
   ```

   | Variable | Purpose |
   | --- | --- |
   | `DATABASE_URL` | Pooled Postgres URL used by the app at runtime (`lib/prisma.ts`) |
   | `DATABASE_URL_UNPOOLED` | Direct Postgres URL used by Prisma CLI migrations (`prisma7.config.ts`) |
   | `BETTER_AUTH_URL` | Canonical origin of the app, used by Better Auth for callbacks and CSRF/origin checks |
   | `BETTER_AUTH_SECRET` | Random secret (>= 32 chars) for signing sessions |
   | `BETTER_AUTH_TRUSTED_ORIGINS` | Optional exact comma-separated extra origins for preview deployments (no wildcards) |

3. Apply the existing migrations:

   ```bash
   pnpm exec prisma migrate deploy
   ```

4. Start the dev server:

   ```bash
   pnpm dev
   ```

   Open [http://localhost:3000](http://localhost:3000) and register your own account, or sign in with the demo credentials above if your database has been seeded.

## Optional: Seed the Demo Data

`prisma/demo-seed.ts` is an opt-in, idempotent seeder for populating a fresh database with the shared demo account and sample store data. It uses deterministic `demo_*` IDs, upserts in foreign-key order, and never deletes rows or touches other businesses.

```bash
DEMO_SEED_ENABLED=true \
DEMO_USER_EMAIL="demo@stockwise.app" \
DEMO_USER_PASSWORD="<at-least-10-characters>" \
pnpm seed:demo
```

No credentials are hardcoded in the seeder; all three variables are required.

## Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the development server |
| `pnpm build` | Build the production app |
| `pnpm start` | Serve the production build |
| `pnpm lint` | Run ESLint |
| `pnpm exec prisma migrate deploy` | Apply committed migrations to the configured database |
| `pnpm seed:demo` | Run the opt-in idempotent demo seeder |

## Project Structure

```text
app/
  (auth)/            # Login and register pages
  (protected)/       # Dashboard, products, sales, inventory, reports, settings
  api/               # REST route handlers (products, sales, categories, inventory, reports, auth)
components/          # Feature UI components and shared UI primitives
lib/                 # Auth, Prisma client, guards, dashboard/report/sales logic, Zod schemas
prisma/
  schema.prisma      # Prisma models and enums
  migrations/        # Versioned SQL migrations
  demo-seed.ts       # Opt-in idempotent demo seeder
prisma7.config.ts    # Prisma CLI config (direct connection for migrations)
proxy.ts             # Optimistic auth redirect
```

## Deploying to Vercel + Neon

1. Create a Neon project/branch and set `DATABASE_URL` (pooled `-pooler` host) and `DATABASE_URL_UNPOOLED` (direct host) in Vercel to the **same** branch and database.
2. Apply migrations once against that branch's direct URL: `pnpm exec prisma migrate deploy` (do not run migrations during `next build`).
3. Set `BETTER_AUTH_URL` to the canonical `https://` origin and generate a strong `BETTER_AUTH_SECRET`. For preview deployments, add the exact preview origin(s) to `BETTER_AUTH_TRUSTED_ORIGINS` rather than using wildcards.
4. `postinstall` runs `prisma generate`, so Vercel builds do not need live database access.
