# ShopSphere

ShopSphere is a full-stack, production-oriented e-commerce web application supporting **Guest**, **Customer**, and **Administrator** roles with a minimalist storefront, relational PostgreSQL schema via Prisma ORM, transactional Cash on Delivery checkout, atomic inventory tracking, and an operational admin dashboard.

---

## Technology Stack

- **Frontend:** React 19, JavaScript ES6+, Vite 6, Tailwind CSS v4, React Router v7, React Context API, Axios, Lucide React
- **Backend:** Node.js, Express.js, JavaScript ES6+, JWT (`jsonwebtoken`), `bcrypt`, `helmet`, `cors`, `express-rate-limit`, `zod`, `morgan`
- **Database:** PostgreSQL, Prisma ORM (`^6.3.1`), Prisma Migrations
- **Deployment Targets:** Vercel / Cloudflare Pages (frontend), Render / VPS (backend), Managed PostgreSQL / VPS (database)

---

## Features

### Customer Storefront
- Editorial storefront homepage (curated collection, new arrivals, best sellers, categories)
- Catalog browsing, keyword/SKU search, category/price/in-stock filtering, sorting, and server-side pagination
- Product details with image gallery, stock indicators, approved reviews, and eligible buyer review submission
- JWT authentication (register, login, logout, expiring SHA-256 password reset tokens)
- Profile management, password updates, and multi-address CRUD
- Persistent Shopping Cart and Wishlist (with one-click move-to-cart)
- Transactional Cash on Delivery (COD) checkout with coupon validation, immutable order/address snapshots, order confirmation, order history, and eligible cancellation with stock restoration

### Administrator Dashboard (`/admin`)
- Protected operational overview (revenue, orders, customers, products, 7-day chart, low-stock alerts, best sellers)
- Product CRUD, SKU/pricing/discounts, multi-image management, and Draft/Published/Archived status controls
- Category CRUD with non-empty deletion guards
- Inventory management, stock adjustments, and immutable `InventoryMovement` audit trail
- Order fulfillment lifecycle updates and COD payment collection tracking
- Customer administration (`ACTIVE` / `SUSPENDED` account controls)
- Coupon creation (percentage/fixed, validity dates, minimum spend, usage limits)
- Review moderation (`PENDING`, `APPROVED`, `HIDDEN`)
- Low-stock / out-of-stock / new-order notifications
- Sales, Product Performance, and Low-Stock reports with sanitized CSV export

---

## Project Structure

```text
ShopSphere/
├── frontend/
│   ├── public/images/products/   # Studio SVG product imagery
│   ├── public/_redirects         # Cloudflare Pages SPA fallback
│   ├── vercel.json               # Vercel SPA routing config
│   └── src/
│       ├── components/           # Reusable UI primitives, common nav/cards, route guards
│       ├── context/              # AuthContext, CartContext, WishlistContext, ToastContext
│       ├── layouts/              # CustomerLayout, AuthLayout, AdminLayout, AccountLayout
│       ├── pages/
│       │   ├── customer/         # 13 storefront/account pages + NotFoundPage
│       │   ├── auth/             # Login, Register, PasswordReset
│       │   └── admin/            # 11 admin console pages
│       ├── services/             # Centralized Axios API clients
│       └── utils/                # Currency, date, class utilities
├── backend/
│   ├── prisma/
│   │   ├── migrations/           # PostgreSQL migrations & CHECK constraints
│   │   ├── schema.prisma         # 16 relational models
│   │   └── seed.js               # Idempotent dev seed & env-based admin provisioning
│   ├── src/
│   │   ├── config/               # Env loader & Prisma singleton
│   │   ├── controllers/          # 15 HTTP controllers
│   │   ├── middleware/           # Auth, RBAC, Zod validation, rate-limiting, error handler
│   │   ├── routes/               # 15 REST route modules + /api/health
│   │   ├── services/             # Business logic & Prisma transactions
│   │   ├── utils/                # AppError, JWT, pagination, response envelope
│   │   ├── validators/           # Zod request schemas
│   │   ├── app.js
│   │   └── server.js
│   └── tests/                    # Automated API, transaction, concurrency & security suites
├── documentation/
│   ├── requirements.md
│   ├── architecture.md
│   ├── database-documentation.md
│   ├── api-documentation.md
│   ├── deployment-guide.md
│   ├── testing-report.md
│   ├── defect-log.md
│   ├── er-diagram/
│   └── postman/ShopSphere.postman_collection.json
├── render.yaml
└── .gitignore
```

---

## Prerequisites

- **Node.js:** v20+ (verified on v24.18.0)
- **npm:** v10+
- **PostgreSQL:** v15+ running locally or hosted

---

## Installation & Environment Configuration

1. **Install dependencies:**
   ```powershell
   cd backend; npm install
   cd ..\frontend; npm install
   ```

2. **Configure Backend (`backend/.env`):**
   Copy `backend/.env.example` to `backend/.env` and configure:
   ```env
   PORT=5000
   NODE_ENV=development
   DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/shopsphere?schema=public"
   JWT_SECRET="replace-with-a-strong-random-secret-at-least-32-chars"
   JWT_EXPIRES_IN=7d
   CORS_ORIGIN=http://localhost:5173
   FRONTEND_URL=http://localhost:5173
   SMTP_HOST=smtp.example.com
   SMTP_PORT=587
   SMTP_USER=your-smtp-user
   SMTP_PASS=your-smtp-password
   MAIL_FROM="ShopSphere <no-reply@shopsphere.local>"
   SEED_ADMIN_NAME="ShopSphere Admin"
   SEED_ADMIN_EMAIL="admin@shopsphere.local"
   SEED_ADMIN_PASSWORD="your-strong-local-admin-password"
   ```

3. **Configure Frontend (`frontend/.env`):**
   Copy `frontend/.env.example` to `frontend/.env`:
   ```env
   VITE_API_BASE_URL=/api
   VITE_APP_NAME=ShopSphere
   ```

---

## Database Setup, Migrations & Seeding

1. **Create database in PostgreSQL:**
   ```sql
   CREATE DATABASE shopsphere;
   ```
2. **Generate Prisma Client & apply migrations:**
   ```powershell
   cd backend
   npx prisma generate
   npx prisma migrate dev
   ```
3. **Seed initial categories, products, coupons, and admin account:**
   ```powershell
   npx prisma db seed
   ```
   *(If `SEED_ADMIN_PASSWORD` is omitted from `backend/.env`, `seed.js` generates a random password at runtime and prints it once to the terminal without storing credentials in source control.)*

---

## Running Locally

### Start Backend API (`http://localhost:5000`)
```powershell
cd backend
npm run dev
```

### Start Frontend App (`http://localhost:5173`)
```powershell
cd frontend
npm run dev
```

Verify health endpoint at `http://localhost:5000/api/health` (`200 OK` with `"database": "connected"`).

---

## Testing

### Backend Integration, Concurrency & Security Suites
```powershell
cd backend
npm test
```
Runs `tests/api.integration.test.js`, `tests/checkout.phase7.test.js`, and `tests/security.phase9.test.js` (`17/17` tests covering all 15 REST groups, JWT/RBAC, atomic stock concurrency, transaction rollback, and security controls).

### Frontend Production Build
```powershell
cd frontend
npm run build
```

---

## Deployment

Production configuration files are included for **Vercel** (`frontend/vercel.json`), **Cloudflare Pages** (`frontend/public/_redirects`), and **Render** (`render.yaml`). See [documentation/deployment-guide.md](documentation/deployment-guide.md) for full environment variable, migration, backup, and verification instructions.

---

## Documentation Index

- [Requirements](documentation/requirements.md)
- [System Architecture](documentation/architecture.md)
- [Entity-Relationship Diagram](documentation/er-diagram/er-diagram.md)
- [Database Documentation](documentation/database-documentation.md)
- [API Documentation](documentation/api-documentation.md)
- [Postman Collection](documentation/postman/ShopSphere.postman_collection.json)
- [Testing Report](documentation/testing-report.md)
- [Defect Log](documentation/defect-log.md)
- [Deployment Guide](documentation/deployment-guide.md)
