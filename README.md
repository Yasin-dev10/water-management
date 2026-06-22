# Multi-Tenant Water Management System

A full-stack SaaS platform for managing multiple water well companies, with role-based access control, billing, payments, meter readings, and analytics.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15, TypeScript, Tailwind CSS, TanStack Query, Recharts |
| Backend | Node.js, Express.js, TypeScript, Prisma ORM |
| Database | PostgreSQL (multi-tenant) |
| Mobile | Flutter (structure ready) |
| Auth | JWT (access + refresh tokens) |

## Architecture

```
water-management/
├── backend/         # Express API + Prisma
│   ├── prisma/      # Schema + seed
│   └── src/
│       ├── controllers/
│       ├── middleware/
│       ├── routes/
│       └── utils/
├── frontend/        # Next.js 15 app
│   └── src/
│       ├── app/     # App Router pages
│       ├── components/
│       └── lib/
├── mobile/          # Flutter (planned)
└── docker-compose.yml
```

## Roles

| Role | Access |
|------|--------|
| Super Admin | All tenants, subscriptions, global reports |
| Tenant Admin | Full access within their company |
| Cashier | Payments, bills, customers |
| Meter Reader | Meter readings |
| Technician | Maintenance, complaints |
| Customer | Mobile app only |

## Quick Start

### Prerequisites
- Node.js 20+
- PostgreSQL 16+

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your DATABASE_URL and secrets
npx prisma migrate dev
npx prisma db seed
npm run dev
```

### 2. Frontend Setup

```bash
cd frontend
npm install
# Create .env.local with:
# NEXT_PUBLIC_API_URL=http://localhost:5000/api
npm run dev
```

### 3. Docker (recommended)

```bash
docker-compose up -d
```

## Default Credentials

| Role | Email | Password |
|------|-------|----------|
| Super Admin | superadmin@system.com | SuperAdmin@123 |
| Tenant Admin | admin@demowater.com | TenantAdmin@123 |
| Cashier | cashier@demowater.com | Staff@123 |
| Meter Reader | reader@demowater.com | Staff@123 |
| Technician | tech@demowater.com | Staff@123 |

## API Endpoints

```
POST /api/auth/login
GET  /api/auth/me
POST /api/auth/refresh

GET/POST /api/tenants          (Super Admin)
GET/POST /api/customers
GET/POST /api/meters
GET/POST /api/meter-readings
GET/POST /api/bills
POST     /api/bills/generate
POST     /api/bills/generate-bulk
GET/POST /api/payments
GET/POST /api/complaints
GET/POST /api/maintenance
GET/POST /api/water-production
GET/POST /api/inventory
GET/POST /api/expenses
GET      /api/reports/revenue
GET      /api/reports/collections
GET      /api/dashboard/tenant
GET      /api/dashboard/super-admin
```

## Multi-Tenancy

Each water company (tenant) has complete data isolation:
- All queries filter by `tenantId`
- JWT tokens carry `tenantId` claims
- Middleware blocks cross-tenant data access
- Tenant status is checked on every request

## Features

- ✅ Super Admin dashboard with global analytics
- ✅ Tenant company management & approval
- ✅ Subscription management (Basic/Standard/Premium)
- ✅ Customer registration & management
- ✅ Meter management & replacement tracking
- ✅ Meter reading capture with GPS & photo support
- ✅ Automatic bill generation (individual & bulk)
- ✅ Configurable tariffs with service fees, tax, penalty
- ✅ Payment collection (EVC Plus, Zaad, Sahal, Bank, Cash)
- ✅ Receipt generation
- ✅ Customer complaint tracking workflow
- ✅ Maintenance records & scheduling
- ✅ Water production daily records & trends
- ✅ Inventory management with reorder alerts
- ✅ Expense tracking by category
- ✅ Financial reports (revenue, collections, P&L)
- ✅ Role-based access control
- ✅ Audit logging
- ✅ JWT auth with refresh tokens
