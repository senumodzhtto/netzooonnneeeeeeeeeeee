# NETZONE — Premium V2Ray VPN Sales Platform

A production-ready full-stack VPN service management platform built with Next.js 15, TypeScript, Prisma, PostgreSQL, and 3x-ui integration.

---

## Table of Contents

1. [Overview](#overview)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [Quick Start](#quick-start)
5. [Environment Variables](#environment-variables)
6. [Database Setup](#database-setup)
7. [Running the App](#running-the-app)
8. [Docker Deployment](#docker-deployment)
9. [3x-ui Integration Guide](#3x-ui-integration-guide)
10. [Business Flow](#business-flow)
11. [Admin Guide](#admin-guide)
12. [API Reference](#api-reference)

---

## Overview

NETZONE is a complete B2C VPN service platform where:

- Customers register, choose a plan, pay, and receive a V2Ray config
- Admins review payment proofs and approve orders
- On approval, the system **automatically provisions a V2Ray client** in a 3x-ui panel
- The generated config/URI is displayed in the customer's dashboard

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15 (App Router), TypeScript, Tailwind CSS |
| Auth | Custom JWT with `jose`, HTTP-only cookies |
| ORM | Prisma |
| Database | PostgreSQL |
| Validation | Zod + React Hook Form |
| File Upload | Native Next.js FormData + fs |
| 3x-ui | Custom REST service in `src/lib/threexui.ts` |
| Deployment | Docker + docker-compose |

---

## Project Structure

```
netzone/
├── prisma/
│   ├── schema.prisma          # Full database schema
│   └── seed.ts                # Seed admin + plans
├── src/
│   ├── app/
│   │   ├── (auth)/            # Login, Register, Forgot password
│   │   ├── (dashboard)/       # Customer dashboard routes
│   │   ├── (admin)/           # Admin panel routes
│   │   ├── api/               # All API routes
│   │   └── page.tsx           # Landing page
│   ├── components/
│   │   ├── ui/                # Button, Modal, Badge, Toaster
│   │   ├── landing/           # Navbar, Hero, Pricing, FAQ, Footer
│   │   ├── dashboard/         # OrderCard, TicketList, etc.
│   │   └── admin/             # OrderDetail, PlansManager, etc.
│   ├── lib/
│   │   ├── auth.ts            # JWT session management
│   │   ├── prisma.ts          # Prisma client singleton
│   │   ├── threexui.ts        # 3x-ui integration service
│   │   ├── upload.ts          # File upload utility
│   │   ├── utils.ts           # Helpers and formatters
│   │   └── validations.ts     # Zod schemas
│   ├── hooks/
│   │   └── use-toast.ts       # Toast notification hook
│   └── middleware.ts           # Route protection middleware
├── public/
│   └── uploads/               # Uploaded payment proofs
├── .env.example
├── Dockerfile
├── docker-compose.yml
└── README.md
```

---

## Quick Start

### Prerequisites

- Node.js 20+
- PostgreSQL 14+ (or use Docker)
- A 3x-ui panel instance (for V2Ray provisioning)

### 1. Clone and install

```bash
git clone <your-repo>
cd netzone
npm install
```

### 2. Set environment variables

```bash
cp .env.example .env
# Edit .env with your values
```

See [Environment Variables](#environment-variables) for full reference.

### 3. Set up the database

```bash
# Apply migrations
npm run db:migrate:dev

# Seed admin user and sample plans
npm run db:seed
```

### 4. Start development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

**Default admin credentials** (from seed):
- Email: `admin@netzone.lk`
- Password: `Admin@123456`

---

## Environment Variables

Copy `.env.example` to `.env` and fill in:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/netzone"

# Auth (generate with: openssl rand -base64 32)
JWT_SECRET="your-super-secret-key"
NEXTAUTH_SECRET="another-secret-key"
NEXTAUTH_URL="http://localhost:3000"

# Admin seed
ADMIN_SEED_EMAIL="admin@netzone.lk"
ADMIN_SEED_PASSWORD="Admin@123456"

# 3x-ui Panel
THREEXUI_BASE_URL="https://your-panel.example.com:2053"
THREEXUI_USERNAME="admin"
THREEXUI_PASSWORD="your-panel-password"
THREEXUI_INBOUND_ID="1"
THREEXUI_SERVER_NAME="NETZONE Server 1"
```

---

## Database Setup

```bash
# Development: create migration and apply
npm run db:migrate:dev

# Production: apply existing migrations
npm run db:migrate

# Seed initial data (admin user + 3 plans)
npm run db:seed

# Open Prisma Studio (visual DB browser)
npm run db:studio

# Full reset (dev only)
npm run db:reset
```

---

## Running the App

```bash
# Development
npm run dev

# Build for production
npm run build

# Start production server
npm run start
```

---

## Docker Deployment

```bash
# Copy and configure environment
cp .env.example .env
# Edit .env with production values

# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f app

# Run migrations in container (first time)
docker-compose run --rm migrate

# Stop all services
docker-compose down
```

Services started:
- `postgres` — PostgreSQL 16
- `app` — Next.js app on port 3000
- `migrate` — Runs migrations + seed once

---

## 3x-ui Integration Guide

### How It Works

When an admin approves a payment:

1. `PATCH /api/admin/orders/:id` with `{ action: "approve" }` is called
2. The order status changes to `APPROVED`
3. `runProvisioningPipeline(orderId)` fires **asynchronously**
4. It logs in to 3x-ui, creates a V2Ray client, saves the result to `ProvisionedService`
5. Order status becomes `ACTIVE` (success) or `FAILED` (error)
6. Customer sees the config in their dashboard

### Adapter Configuration

All 3x-ui endpoint paths and request shapes are isolated in **`src/lib/threexui.ts`** in the `ADAPTER SECTION`.

If your 3x-ui installation uses different endpoints, edit the `adapter()` function:

```typescript
// src/lib/threexui.ts — ADAPTER SECTION

function adapter(config: AdapterConfig) {
  const base = `${config.baseUrl}${config.pathPrefix}`
  return {
    // ↓ Change these if your panel uses different paths
    loginEndpoint: `${base}/login`,
    addClientEndpoint: (inboundId: number) => `${base}/xui/inbound/addClient`,
    getInboundEndpoint: (inboundId: number) => `${base}/xui/inbound/get/${inboundId}`,

    // ↓ Change payload shape if your panel version differs
    buildClientPayload(params) {
      // ...
    }
  }
}
```

### Common 3x-ui versions

| Version | Login path | Add client path |
|---------|-----------|-----------------|
| v2.x | `/login` | `/xui/inbound/addClient` |
| v1.x | `/panel/login` | `/panel/inbound/addClient` |

Set `THREEXUI_PATH_PREFIX=/panel` in `.env` for panels with `/panel` prefix.

### Finding Your Inbound ID

1. Log into your 3x-ui panel
2. Go to **Inbounds** tab
3. Find the inbound you want to use
4. Note its **ID** number
5. Set `THREEXUI_INBOUND_ID=<that number>` in `.env`

### Testing Without a Real Panel

In development, you can mock provisioning by temporarily modifying `provisionV2RayClient()` in `threexui.ts` to return a mock result:

```typescript
// Temporary mock for development
export async function provisionV2RayClient(params) {
  return {
    success: true,
    clientUuid: 'mock-uuid-' + Date.now(),
    clientEmail: 'mock_' + params.orderId,
    inboundId: 1,
    connectionUri: 'vless://mock-uuid@server.example.com:443?type=tcp#NETZONE-Test',
    expiryTimestamp: new Date(Date.now() + params.durationDays * 86400000),
    trafficQuotaGB: params.trafficGB,
  }
}
```

---

## Business Flow

```
Customer registers
       ↓
Customer logs in
       ↓
Customer selects plan → Order created (PENDING_PAYMENT)
       ↓
Customer uploads payment proof
       ↓
Order status → PAYMENT_SUBMITTED
       ↓
Admin reviews proof in /admin/orders
       ↓
     ┌─ Admin REJECTS → Order status: REJECTED (with reason)
     │                  Customer can resubmit proof
     │
     └─ Admin APPROVES → Order status: APPROVED
                         ↓
                  runProvisioningPipeline()
                         ↓
                  3x-ui client created
                         ↓
                  Config saved to DB
                         ↓
                  Order status: ACTIVE
                         ↓
                  Customer sees config in dashboard
```

---

## Admin Guide

### Dashboard: `/admin`
- Overview stats: users, active services, pending payments, revenue, open tickets

### Orders: `/admin/orders`
- Filter by status
- Click any order to open detail view
- **Approve**: triggers auto-provisioning
- **Reject**: requires a reason that is shown to the customer
- **Reprovision**: retry provisioning for FAILED/ACTIVE orders
- **Suspend / Expire**: manage service lifecycle

### Plans: `/admin/plans`
- Create, edit, activate/deactivate plans
- Changes immediately reflect on landing page

### Users: `/admin/users`
- View all customers
- Suspend or reactivate accounts

### Support: `/admin/tickets`
- View all customer tickets
- Reply inline
- Close tickets

---

## API Reference

### Auth
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/auth/me` | Current session |

### Orders (Customer)
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/orders` | List my orders |
| POST | `/api/orders` | Create order |
| POST | `/api/orders/upload` | Upload payment proof |

### Plans
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/plans` | List active plans |
| POST | `/api/plans` | Create plan (admin) |
| PATCH | `/api/plans/:id` | Update plan (admin) |
| DELETE | `/api/plans/:id` | Deactivate plan (admin) |

### Admin
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/admin/stats` | Dashboard stats |
| GET | `/api/admin/orders` | All orders (filterable) |
| GET | `/api/admin/orders/:id` | Order detail |
| PATCH | `/api/admin/orders/:id` | approve/reject/reprovision/suspend/expire |
| GET | `/api/admin/users` | All customers |
| PATCH | `/api/admin/users/:id` | suspend/activate |

### Support
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/support` | List tickets |
| POST | `/api/support` | Create ticket |
| GET | `/api/support/:id` | Ticket detail |
| POST | `/api/support/:id` | Reply to ticket |
| PATCH | `/api/support/:id` | Update ticket status |

### User
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/user/password` | Change password |

---

## Security

- Passwords hashed with **bcrypt** (12 rounds)
- Sessions via **signed JWT** in HTTP-only cookies
- All sensitive API routes verify session server-side
- File upload validates MIME type and file size
- Users can only access their own orders/tickets
- Admin routes require `role === ADMIN` check

---

## Contact

- **Owner**: SENUMODZ
- **Email**: senumodz@gmail.com
- **Location**: Galle, Sri Lanka
