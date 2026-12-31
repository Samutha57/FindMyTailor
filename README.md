# FindMyTailor

**FindMyTailor** is a full-stack custom tailoring platform connecting customers with local tailors. Customers can browse tailoring studios, compare stitching prices, submit custom garment orders, and track progress across a 9-stage workflow. Tailors manage incoming orders, advance production stages, and maintain their services and shop profile, while the internal handling team has a separate password-protected `/admin` console.

---

## Technology Stack

- **Database:** PostgreSQL with Prisma ORM (`@prisma/client` `^5.22.0`)
- **Backend API:** Node.js, Express.js, TypeScript, `bcryptjs`, `jsonwebtoken`, Zod
- **Frontend:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Lucide Icons
- **State & Forms:** Redux Toolkit, RTK Query, React Hook Form, Zod resolvers

---

## Project Structure

```text
FindMyTailor/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma              # User, TailorProfile, Service, Order, OrderStatusHistory
│   │   ├── seed.ts                    # Sample customers, tailors, services & orders
│   │   └── migrations/                # PostgreSQL migration SQL
│   ├── src/
│   │   ├── config/                    # Prisma singleton (db.ts) & JWT helpers (jwt.ts)
│   │   ├── controllers/               # auth, tailor, service, order, admin controllers
│   │   ├── middleware/                # JWT auth, role checks, requireAdmin, Zod validation
│   │   ├── routes/                    # /api/auth, /api/tailors, /api/services, /api/orders, /api/admin
│   │   ├── services/                  # Business logic & Prisma transactions
│   │   └── index.ts                   # Express entry point (/api/health & CORS)
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx               # Landing page & 9-stage workflow overview
│   │   │   ├── login/page.tsx         # Sign in (with quick demo autofill)
│   │   │   ├── register/page.tsx      # Customer / Tailor registration
│   │   │   ├── tailors/               # Public tailor discovery & studio detail pages
│   │   │   ├── customer/              # Customer dashboard, orders & booking flow
│   │   │   ├── tailor/                # Tailor dashboard, orders workbench, services & profile
│   │   │   └── admin/page.tsx         # Standalone Handling Team Admin Console
│   │   ├── components/                # Navbar, Footer, AuthProvider, StatusBadge, StatusTimeline
│   │   ├── features/                  # authSlice & RTK Query apiSlice
│   │   └── lib/                       # Redux store & formatting helpers
│   ├── .env.example
│   └── package.json
└── README.md
```

---

## Prerequisites

- **Node.js:** v18+ (tested on Node v24) and `npm`
- **PostgreSQL:** A running local PostgreSQL instance **or** a hosted PostgreSQL database (such as [Neon](https://neon.tech) or Supabase)

---

## Step-by-Step Setup & Run Guide

### 1. Clone the Repository

```powershell
git clone https://github.com/Samutha57/FindMyTailor.git
cd FindMyTailor
```

### 2. Backend Setup (`backend/`)

1. **Install dependencies:**
   ```powershell
   cd backend
   npm install
   ```

2. **Create `.env` from `.env.example`:**
   ```powershell
   Copy-Item .env.example .env
   ```
   Edit `backend/.env` with your PostgreSQL connection string and credentials:
   ```env
   PORT=5000
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/findmytailor?schema=public"
   DIRECT_URL="postgresql://postgres:postgres@localhost:5432/findmytailor?schema=public"
   JWT_SECRET="replace_with_a_strong_secret_key"
   JWT_EXPIRES_IN="7d"
   CLIENT_URL="http://localhost:3000"
   ADMIN_EMAIL="admin@findmytailor.com"
   ADMIN_PASSWORD="Admin@123!"
   ```

   > **Using Neon PostgreSQL?**
   > - Set `DATABASE_URL` to your `-pooler` URL with `?sslmode=require&pgbouncer=true&connect_timeout=30&pool_timeout=60`.
   > - Set `DIRECT_URL` to your direct (non-pooler) URL with `?sslmode=require&connect_timeout=30&pool_timeout=60`.
   > - Remove `channel_binding=require` if Prisma reports `P1001` connection timeouts on cold start.

3. **Generate Prisma client, apply schema, and seed sample data:**
   ```powershell
   npm run prisma:generate
   npx prisma migrate deploy
   npm run prisma:seed
   ```
   *(If you prefer schema push without migration history, use `npm run prisma:push` instead of `npx prisma migrate deploy`.)*

4. **Start the backend server:**
   ```powershell
   npm run dev
   ```
   - API runs at: `http://localhost:5000`
   - Health check: `http://localhost:5000/api/health` (returns `"database": "healthy"` when connected)

### 3. Frontend Setup (`frontend/`)

Open a **second terminal** from the repository root:

1. **Install dependencies:**
   ```powershell
   cd frontend
   npm install
   ```

2. **Create `.env.local` from `.env.example`:**
   ```powershell
   Copy-Item .env.example .env.local
   ```
   Default `frontend/.env.local`:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000/api
   ```

3. **Start the frontend development server:**
   ```powershell
   npm run dev
   ```
   - Application runs at: **`http://localhost:3000`**

### Production Build & Run

- **Backend** (in `backend/`):
  ```powershell
  npm run build
  npm start
  ```
- **Frontend** (in `frontend/`):
  ```powershell
  npm run build
  npm start
  ```

---

## How to Access Every Part of the App

### Storefront & User Portals
| Area | URL | Notes |
| :--- | :--- | :--- |
| **Home Page** | `http://localhost:3000` | Search bar, quick service filters, 9-stage overview |
| **Browse Tailors** | `http://localhost:3000/tailors` | Search by shop/owner/locality & filter by service |
| **Sign In / Register** | `http://localhost:3000/login`, `/register` | Customer or Tailor sign-up; `/login` includes demo autofill |
| **Customer Portal** | `http://localhost:3000/customer/dashboard` | Order stats, `/customer/orders`, `/customer/orders/new` |
| **Tailor Workbench** | `http://localhost:3000/tailor/dashboard` | Incoming orders, `/tailor/orders`, `/tailor/services`, `/tailor/profile` |

### Handling Team Admin Console (Separate & Protected)
The Admin Console is **hidden from the public navigation bar and footer** and uses its own authentication token (`ADMIN_EMAIL` / `ADMIN_PASSWORD` from `backend/.env`):

- **URL:** **`http://localhost:3000/admin`** (navigate directly)
- **Default Team Credentials** (configured in `backend/.env` / `.env.example`):
  - **Email:** `admin@findmytailor.com`
  - **Password:** `Admin@123!`
- **Capabilities:** View platform KPIs, add/edit/delete Tailor Studios (creates both `User` and `TailorProfile`), inspect and delete Orders, Services, and Users (with cascade delete confirmation when linked records exist).
- *(Optional)* You can also inspect raw database tables by running `npx prisma studio` inside `backend/`.

---

## Pre-Seeded Demo Accounts

Running `npm run prisma:seed` inside `backend/` creates these demo accounts (all use password **`Password123!`**):

| Role | Email | Password | Details |
| :--- | :--- | :--- | :--- |
| **Customer** | `customer@example.com` | `Password123!` | Priya Sharma (with sample orders) |
| **Customer** | `arun@example.com` | `Password123!` | Arun Patel |
| **Tailor** | `royal.tailors@example.com` | `Password123!` | Royal Heritage Bespoke Tailors |
| **Tailor** | `silkstitch@example.com` | `Password123!` | Silk & Needle Boutique Tailoring |
| **Tailor** | `urbanfit@example.com` | `Password123!` | UrbanFit Modern Tailors |

---

## 9-Stage Order Lifecycle

$$\text{ORDER\_PLACED} \longrightarrow \text{ACCEPTED} \longrightarrow \text{MEASUREMENT} \longrightarrow \text{CUTTING} \longrightarrow \text{STITCHING} \longrightarrow \text{FINISHING} \longrightarrow \text{QUALITY\_CHECK} \longrightarrow \text{READY\_FOR\_PICKUP} \longrightarrow \text{COMPLETED}$$

- At `ORDER_PLACED`, tailors can **Accept** (`ACCEPTED`) or **Reject** (`REJECTED`).
- Accepted orders advance sequentially through the remaining stages, with every transition recorded in `OrderStatusHistory`.

---

## API Routes Summary

| Prefix | Access | Endpoints |
| :--- | :--- | :--- |
| `/api/health` | Public | `GET /` (server + database health) |
| `/api/auth` | Public / JWT | `POST /register`, `POST /login`, `GET /me` |
| `/api/tailors` | Public / Tailor JWT | `GET /`, `GET /:id`, `GET /me/profile`, `PUT /me/profile` |
| `/api/services` | Public / Tailor JWT | `GET /tailor/:tailorProfileId`, `GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id` |
| `/api/orders` | Customer / Tailor JWT | `POST /`, `GET /my-orders`, `GET /tailor-orders`, `PATCH /:id/status`, `GET /:id` |
| `/api/admin` | Admin JWT (`requireAdmin`) | `POST /login`, `GET /overview`, `POST /tailors`, `PUT /tailors/:id`, `DELETE /tailors/:id`, `DELETE /services/:id`, `DELETE /orders/:id`, `DELETE /users/:id` |

---

## Troubleshooting (Windows / PowerShell)

1. **`Error: listen EADDRINUSE: address already in use :::5000`**
   Stop the existing process using port `5000` and restart:
   ```powershell
   Get-NetTCPConnection -LocalPort 5000 -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
   npm run dev
   ```
2. **Prisma `P1001: Can't reach database server` on Neon**
   Ensure `DATABASE_URL` and `DIRECT_URL` include `connect_timeout=30&pool_timeout=60` (and `pgbouncer=true` on the `-pooler` URL) and that your network allows outbound port `5432`.
3. **Next.js `404` / `ChunkLoadError` / `__webpack_modules__` error**
   Avoid running `npm run build` while `npm run dev` is active. Stop any process on port `3000`, delete `.next`, and restart `npm run dev`:
   ```powershell
   Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
   Remove-Item -Recurse -Force .next -ErrorAction SilentlyContinue
   npm run dev
   ```
