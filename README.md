# Lolim — dropshipping storefront

Electronics storefront for Localhost Limited. Next.js 14 (App Router) +
Tailwind CSS on the frontend, Next.js Route Handlers for the API, PostgreSQL + Prisma
for storage. Prices are in KES; checkout pays via M-Pesa STK push to your till.

## Stack

- **Frontend:** Next.js 14 App Router, React 18, Tailwind CSS, Radix UI primitives,
  Framer Motion for micro-animations
- **Backend:** Next.js Route Handlers (REST) under `src/app/api`
- **Database:** PostgreSQL via Prisma ORM
- **Cart:** stateless, stored in an httpOnly cookie (`lolim_cart`) — no database table
- **Payments:** M-Pesa STK push (Lipa Na M-Pesa Online, Buy Goods) via Safaricom's
  Daraja API. Cards are a disabled "coming soon" option in the UI for now.

## Setup

```bash
npm install
cp .env.example .env   # fill in DATABASE_URL (and ADMIN_SECRET if you want to change it)

npm run db:migrate     # creates the Postgres schema
npm run db:seed        # loads 3 sample electronics products

npm run dev            # http://localhost:3000
```

Visit `/shop` for the storefront, `/` for the landing page, `/admin/login` for the
admin panel (enter your `ADMIN_SECRET`).

## M-Pesa setup

1. Register on [developer.safaricom.co.ke](https://developer.safaricom.co.ke) and create
   an app to get a **Consumer Key** and **Consumer Secret**.
2. Fill in `.env`: `MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET`.
3. For **sandbox** testing (default, `MPESA_ENV=sandbox`): use Safaricom's public test
   shortcode `174379` and its published test passkey (in the Daraja docs) for
   `MPESA_SHORTCODE` / `MPESA_PASSKEY` — no real till needed yet.
4. `MPESA_CALLBACK_URL` must be a public HTTPS URL — Safaricom cannot call `localhost`.
   Deploy to Vercel first (`vercel deploy`), then set this to
   `https://<your-domain>/api/mpesa/callback`.
5. Once sandbox checkout works end-to-end, switch `MPESA_ENV=production` and replace
   `MPESA_SHORTCODE`/`MPESA_PASSKEY` with your real till's values (Safaricom gives you
   the passkey after your till is approved for Lipa Na M-Pesa Online).

**Flow:** checkout creates an `Order` (status `PENDING`, `paymentStatus PENDING`) →
`/api/mpesa/stk-push` triggers the prompt on the customer's phone → the checkout page
polls `/api/orders/[id]/status` → Safaricom's callback (`/api/mpesa/callback`) flips
`paymentStatus` to `PAID` (with the receipt number) or `FAILED`. Fulfillment (`status`)
stays a separate, manual step in `/admin/orders` — payment success doesn't auto-fulfill.

## Admin panel

`/admin/login` — enter `ADMIN_SECRET` to sign in (sets an httpOnly cookie, one operator,
no user accounts). Once signed in:

- `/admin` — order count, pending count, product count, total revenue
- `/admin/orders` — every order, with a status dropdown (Pending/Fulfilled/Cancelled)
- `/admin/products` — full product CRUD (create, edit, delete)

## API

| Method | Route | Notes |
|---|---|---|
| GET | `/api/products` | Query params: `category` (`ELECTRONICS`\|`CLOTHING`), `sort` (`newest`\|`price-asc`\|`price-desc`\|`popularity`), `search` |
| GET | `/api/products/[id]` | Accepts either the product id or its slug |
| GET | `/api/cart` | Reads the cart cookie |
| POST | `/api/cart` | Body: `{ productId, quantity, variant? }` — `quantity` is the new absolute quantity for that line; `0` removes it |
| POST | `/api/orders` | Body: `{ customerName, customerEmail, customerPhone, shippingAddress }` — line items/total are recomputed server-side from the current cart, never trusted from the client |
| GET | `/api/orders/[id]/status` | Polled by checkout; returns `{ status, paymentStatus }` only |
| POST | `/api/mpesa/stk-push` | Body: `{ orderId }` — triggers the M-Pesa prompt on the order's `customerPhone` |
| POST | `/api/mpesa/callback` | Public webhook Safaricom calls with the payment result — not for you to call directly |
| GET | `/api/admin/orders` | Requires header `x-admin-secret: <ADMIN_SECRET>` |

The `/shop` and `/shop/[slug]` pages query Prisma directly on the server rather than
calling `/api/products` internally — it's the same data, one fewer network hop. The
API routes exist for external/programmatic consumers (and are what `/api/admin/orders`
uses to list everything).

## Notes / deliberate simplifications

- **Cart clears as soon as the order is created**, before payment completes. If M-Pesa
  fails or times out, the checkout page's "Try again" button re-triggers the STK push
  against the same order (it doesn't need the cart back) — but there's no "restore my
  cart" flow if the customer abandons the failed order entirely.
- **Cards are UI-only** — the option is visibly disabled ("Coming soon"); no card
  processor is wired up yet.
- **Cart has no database table.** It's a signed-free httpOnly cookie of
  `{ productId, quantity, variant }` lines, resolved against live product data on every
  request. Add a `Cart`/`CartItem` model if you need carts to survive across devices.
- **Seed images are placeholders** (`picsum.photos`, deterministic by seed name) —
  swap for real supplier photography before launch.
- **Admin auth is a shared secret**, not a real auth system — fine for one internal
  operator, replace before giving access to more people.
# meagainstme
