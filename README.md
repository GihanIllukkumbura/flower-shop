# BookMYBloom — Flower Shop MVC App

A full-stack flower shop web application built with **Express + Supabase** on the backend and **vanilla HTML/CSS/JS** on the frontend. Three customer-facing and admin/seller dashboards share a single API.

- **Customer frontend** — browse products, cart, checkout, orders, wishlist, reviews, wedding/event consultation booking.
- **Seller dashboard** — manage products, view orders, update order status.
- **Admin panel** — users, sellers, products, orders, bookings, dashboard stats.

---

## Table of Contents

- [Architecture](#architecture)
- [Prerequisites](#prerequisites)
- [Supabase Setup](#supabase-setup)
- [Project Configuration](#project-configuration)
- [Installation](#installation)
- [Running the Project](#running-the-project)
- [Environment Variables](#environment-variables)
- [Database Schema (reference)](#database-schema-reference)
- [API Endpoints](#api-endpoints)
- [Default Ports](#default-ports)
- [Troubleshooting](#troubleshooting)

---

## Architecture

```
new_my_folwershop/
├── backend/                 # Express API + Supabase client
│   ├── server.js            # Entry point; serves all frontends & API
│   ├── routes/              # Express route modules (auth, products, cart, orders, ...)
│   ├── controllers/         # Request handlers
│   ├── models/              # Supabase data access (User, Product, Order, ...)
│   ├── middleware/          # Auth middleware, error handler
│   ├── utils/helpers.js     # JWT + password helpers
│   ├── .env.example         # Template for required env vars
│   └── package.json
├── customer-frontend/       # Public storefront (served at /)
│   ├── index.html
│   ├── css/styles.css
│   ├── js/                  # api.js, auth.js, cart.js, router.js, app.js, store.js
│   └── pages/               # products, orders, booking, wishlist, about, ...
├── seller-frontend/         # Seller dashboard (served at /seller)
│   ├── dashboard.html, products.html, add-product.html, edit-product.html, orders.html, profile.html
│   └── js/, css/
├── admin-frontend/          # Admin panel (served at /admin)
│   ├── dashboard.html, products.html, orders.html, bookings.html, users.html, sellers.html
│   └── js/, css/
└── README.md
```

The Express server exposes the REST API under `/api` and statically serves all three frontends from one process, so a single `npm start` runs the whole app.

---

## Prerequisites

- **Node.js** 18+ (recommended: 20 LTS) — [nodejs.org](https://nodejs.org)
- **npm** (bundled with Node.js)
- A **Supabase** project (free tier is fine) — [supabase.com](https://supabase.com)
- A **GitHub** account and the **Git** CLI

---

## Supabase Setup

1. **Create a project** at <https://supabase.com> → *New project*. Pick a region close to your users and note the project URL (e.g. `https://abcdefghijklmnop.supabase.co`).

2. **Get your keys** from the Supabase dashboard:
   - Go to **Project Settings → API**.
   - Copy the **Project URL**.
   - Under **API keys**, copy the **anon / public** key (this is `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`).
   - Under **API keys**, copy the **service_role** key (this is `SUPABASE_SECRET_KEY`). **Keep it secret** — it bypasses Row Level Security. Never paste it into any frontend file or commit it.

3. **(Recommended) Enable Row Level Security** on all tables and write policies that match your access model. The backend connects with the service role key, so RLS only matters if you also use the anon key for direct client calls.

4. **Create the tables** the app expects. Below is the minimum schema — adapt column types/types to your needs. Run these in the **Supabase SQL Editor**:

   ```sql
   -- Users (auth handled by Supabase Auth or your own JWT; this table mirrors the profile)
   create table if not exists public.users (
     id uuid primary key default gen_random_uuid(),
     email text unique not null,
     password_hash text,
     name text,
     phone text,
     is_seller boolean not null default false,
     is_admin boolean not null default false,
     created_at timestamptz not null default now()
   );

   create table if not exists public.products (
     id uuid primary key default gen_random_uuid(),
     seller_id uuid references public.users(id),
     name text not null,
     description text,
     price numeric not null default 0,
     category text,
     image_url text,
     stock integer not null default 0,
     is_active boolean not null default true,
     created_at timestamptz not null default now()
   );

   create table if not exists public.orders (
     id uuid primary key default gen_random_uuid(),
     user_id uuid references public.users(id),
     total numeric not null default 0,
     status text not null default 'pending',
     shipping_address text,
     created_at timestamptz not null default now()
   );

   create table if not exists public.order_items (
     id uuid primary key default gen_random_uuid(),
     order_id uuid references public.orders(id) on delete cascade,
     product_id uuid references public.products(id),
     quantity integer not null default 1,
     price numeric not null default 0
   );

   create table if not exists public.cart (
     id uuid primary key default gen_random_uuid(),
     user_id uuid references public.users(id),
     product_id uuid references public.products(id),
     quantity integer not null default 1
   );

   create table if not exists public.bookings (
     id uuid primary key default gen_random_uuid(),
     user_id uuid references public.users(id),
     event_type text,
     event_date date,
     notes text,
     status text not null default 'pending',
     created_at timestamptz not null default now()
   );

   create table if not exists public.payments (
     id uuid primary key default gen_random_uuid(),
     order_id uuid references public.orders(id),
     amount numeric not null default 0,
     method text,
     status text not null default 'initiated',
     created_at timestamptz not null default now()
   );

   create table if not exists public.reviews (
     id uuid primary key default gen_random_uuid(),
     product_id uuid references public.products(id) on delete cascade,
     user_id uuid references public.users(id),
     rating integer not null default 5,
     comment text,
     created_at timestamptz not null default now()
   );

   create table if not exists public.wishlist (
     id uuid primary key default gen_random_uuid(),
     user_id uuid references public.users(id),
     product_id uuid references public.products(id),
     created_at timestamptz not null default now()
   );
   ```

   > **Tip:** if you use Supabase Auth for identities, you can keep `users` as a "profile" table that references `auth.users(id)` and drop the `password_hash` column. The current backend stores its own hashed passwords in `users.password_hash`.

---

## Project Configuration

### 1. Backend env

Copy the example file and fill in your real values:

```powershell
cd backend
copy .env.example .env
```

Edit `backend/.env`:

```env
JWT_SECRET=change_me
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_ANON_OR_PUBLISHABLE_KEY

# Server-only key (never put this in any frontend code)
SUPABASE_SECRET_KEY=sb_secret_...
# Legacy/alternate name supported by this backend:
# SUPABASE_SERVICE_KEY=YOUR_SERVICE_ROLE_KEY

# Optional
PORT=5000
```

- `JWT_SECRET` — any long random string; used to sign auth tokens. **Do not commit the real value.**
- `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — the anon/public key pair. Safe to ship to frontends (it's protected by RLS).
- `SUPABASE_SECRET_KEY` — the **service role** key. Server-only. If this leaks, anyone can bypass RLS and read/write your entire database.
- `PORT` — defaults to `5000` if omitted. If `5000` is busy, the server auto-increments up to 10 times and logs the final URL.

### 2. Frontend config

The frontends talk to the API at the same origin by default (`const BASE = '/api'` in `customer-frontend/js/api.js` and `admin-frontend/js/api.js`). Because Express serves both the static files and the API, **no extra configuration is needed** — just open the backend URL.

If you ever run the frontends on a different port (e.g. via `npx serve` standalone), edit the `BASE` constant in:
- `customer-frontend/js/api.js`
- `admin-frontend/js/api.js`
- `seller-frontend/js/api.js` (if present)

to point at the backend, e.g. `const BASE = 'http://localhost:5000/api';`.

---

## Installation

From the project root:

```powershell
# 1. Install backend dependencies
cd backend
npm install

# 2. (optional) Install frontend static-serve dev deps
cd ..\customer-frontend && npm install
cd ..\seller-frontend && npm install
cd ..\admin-frontend && npm install
cd ..
```

The frontends are plain static files — `npm install` is only needed if you want to use the `npx serve` dev servers (see [Running the Project](#running-the-project)).

---

## Running the Project

### Option A — All-in-one (recommended)

This starts the Express server, which serves the API **and** all three frontends:

```powershell
cd backend
npm run dev     # uses nodemon, auto-restarts on changes
# or
npm start       # plain node
```

Then open:

| App | URL |
|---|---|
| Customer storefront | <http://localhost:5000> |
| Seller dashboard | <http://localhost:5000/seller> |
| Admin panel | <http://localhost:5000/admin> |
| API health check | <http://localhost:5000/api/health` |

### Option B — Standalone frontend dev servers

Useful when iterating on a single dashboard without restarting the backend. Each frontend has its own `package.json` with a `serve` script:

```powershell
# terminal 1 — backend
cd backend && npm run dev

# terminal 2 — customer
cd customer-frontend && npm start   # http://localhost:3000

# terminal 3 — seller
cd seller-frontend && npm start     # http://localhost:3001

# terminal 4 — admin
cd admin-frontend && npm start      # http://localhost:3002
```

> **CORS** is enabled for all origins (`cors({ origin: true, credentials: true })`), so the standalone frontends can talk to the backend on port 5000. If you run standalone frontends, update the `BASE` constant in their `js/api.js` to `http://localhost:5000/api`.

### Seed sample data (optional)

If you've wired up the seed controller, POST to `/api/seed` to create demo users/products:

```powershell
curl -X POST http://localhost:5000/api/seed
```

---

## Environment Variables

| Variable | Required | Where used | Notes |
|---|---|---|---|
| `JWT_SECRET` | Yes | Backend | Signing secret for auth tokens. Long random string. |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Backend | Supabase project URL. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Yes | Backend | Supabase **anon / public** key. |
| `SUPABASE_SECRET_KEY` | Yes | Backend | Supabase **service_role** key. Server-only. |
| `PORT` | No | Backend | API port. Default `5000`. |
| `SKIP_PASSWORD_CHECK` | No | Backend | Set to `true` to skip password verification for admin/seller logins (dev only). |

> The `NEXT_PUBLIC_` prefix is a convention borrowed from Next.js. In this app it's just a regular env var — the prefix has no special behavior.

---

## Database Schema (reference)

| Table | Purpose |
|---|---|
| `users` | Accounts; flags `is_seller`, `is_admin`. |
| `products` | Catalog items with price, category, stock. |
| `orders` | Customer orders; status lifecycle managed by admin/seller. |
| `order_items` | Line items for each order. |
| `cart` | Persistent shopping cart per user. |
| `bookings` | Wedding/event consultation requests. |
| `payments` | Payment records linked to orders. |
| `reviews` | Product reviews with rating + comment. |
| `wishlist` | Saved products per user. |

---

## API Endpoints

All routes are prefixed with `/api`. Protected routes require `Authorization: Bearer <token>`.

### Auth
- `POST /api/auth/register` — `{ name, email, password }`
- `POST /api/auth/login` — `{ email, password, accountType?: 'user' | 'seller' | 'admin' }`
- `GET  /api/auth/me`
- `PUT  /api/auth/profile`
- `POST /api/auth/logout`

### Products
- `GET    /api/products` — `?category=&search=&seller_id=&limit=&offset=`
- `GET    /api/products/:id`
- `GET    /api/products/categories`
- `POST   /api/products` *(seller/admin)*
- `PUT    /api/products/:id` *(seller/admin)*
- `DELETE /api/products/:id` *(seller/admin)*

### Cart
- `GET    /api/cart`
- `POST   /api/cart` — `{ product_id, quantity }`
- `PUT    /api/cart/:itemId` — `{ quantity }`
- `DELETE /api/cart/:itemId`
- `DELETE /api/cart`

### Orders
- `POST /api/orders`
- `GET  /api/orders/my-orders`
- `GET  /api/orders/:id`
- `GET  /api/orders` *(admin/seller)*
- `PUT  /api/orders/:id/status` *(admin/seller)*

### Bookings
- `POST /api/bookings`
- `GET  /api/bookings/my-bookings`
- `GET  /api/bookings` *(admin)*
- `PUT  /api/bookings/:id` *(admin)*

### Payments
- `POST /api/payments`
- `GET  /api/payments/order/:orderId`

### Reviews
- `GET  /api/reviews/product/:productId`
- `POST /api/reviews`

### Wishlist
- `GET    /api/wishlist`
- `POST   /api/wishlist` — `{ product_id }`
- `DELETE /api/wishlist/:productId`

### Admin
- `GET  /api/admin/dashboard`
- `GET  /api/admin/users`
- `PUT  /api/admin/users/:id/role`
- `GET  /api/admin/sellers`
- `PUT  /api/admin/sellers/:id/approve`

### Seller
- `GET /api/seller/dashboard`
- `GET /api/seller/orders`

### Public (guest checkout)
- `POST /api/public/orders`

---

## Default Ports

| Process | Port |
|---|---|
| Backend (API + all frontends) | `5000` |
| Customer standalone dev | `3000` |
| Seller standalone dev | `3001` |
| Admin standalone dev | `3002` |

If port 5000 is busy, the backend auto-increments up to 5010 and logs the final URL.

---

## Troubleshooting

- **`Invalid API key` / `401` from Supabase** — double-check `SUPABASE_SECRET_KEY` is the **service_role** key, not the anon key. They are different.
- **`relation "public.users" does not exist`** — you haven't created the tables yet. Run the SQL in [Supabase Setup](#supabase-setup).
- **`EADDRINUSE` / port already in use** — set `PORT=5001` (or any free port) in `backend/.env`, or stop the process occupying the port.
- **`CORS error` in browser console** — only happens in standalone-frontend mode and if the backend isn't reachable at the URL in the frontend's `BASE` constant. Verify the backend is running and update `BASE` if needed.
- **`password_hash` column missing** — if you adapted the schema to use Supabase Auth, remove references to `password_hash` from the `User` model/controllers, or add the column.
- **`SKIP_PASSWORD_CHECK` left on in production** — remove it from `.env`. It disables password verification for admin/seller logins.

---

## License

MIT
