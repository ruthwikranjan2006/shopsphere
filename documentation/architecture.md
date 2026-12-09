# ShopSphere — System Architecture

## 1. Architectural Overview

ShopSphere implements a three-tier client-server architecture with strict separation between presentation, business logic, and relational persistence:

1. **Presentation Layer (`frontend/`):** React 19 + Vite SPA styled with Tailwind CSS v4, routed via React Router (`CustomerLayout`, `AuthLayout`, `AdminLayout`, `AccountLayout`), with state managed by `AuthContext`, `CartContext`, `WishlistContext`, and `ToastContext`, communicating over JSON via centralized Axios interceptors.
2. **Application Layer (`backend/`):** Node.js + Express REST API structured into `routes -> validators -> controllers -> services`, secured with Helmet, dynamic CORS allowlists, `express-rate-limit`, Zod input validation, bcrypt password hashing, JWT authentication, and RBAC (`requireAuth`, `requireRole`).
3. **Data Layer (`PostgreSQL` + `Prisma ORM`):** 16 relational tables with UUID primary keys, `Decimal(10, 2)` monetary fields, PostgreSQL `CHECK` constraints preventing negative inventory, row-level `SELECT ... FOR UPDATE` cart locking, and atomic `prisma.$transaction` blocks for checkout and order cancellation.

## 2. System Architecture Diagram

```mermaid
flowchart TB
    Browser["Guest / Customer / Admin Browser"] -->|"HTTPS"| Frontend["React 19 + Vite SPA (Vercel / Cloudflare Pages)"]
    Frontend -->|"REST JSON + Bearer JWT (/api/*)"| ReverseProxy["Reverse Proxy / Trust Proxy"]
    ReverseProxy -->|"Helmet + CORS + Rate Limiter"| Express["Express.js REST API (Render / VPS)"]

    subgraph BackendLayers["Backend Layered Architecture"]
        Express --> Routes["Routes & Zod Validators"]
        Routes --> Auth["JWT Auth & RBAC Middleware"]
        Auth --> Controllers["Controllers"]
        Controllers --> Services["Domain Services & Prisma Transactions"]
    end

    Services -->|"Parameterized Queries & Row Locks"| Postgres[("PostgreSQL 16-Table Database")]
```

## 3. Checkout & Inventory Transaction Flow

```mermaid
sequenceDiagram
    participant C as Customer SPA
    participant API as Express Checkout Service
    participant DB as PostgreSQL ($transaction)

    C->>API: POST /api/checkout (addressId, couponCode, COD)
    API->>DB: Verify address ownership & SELECT cart FOR UPDATE
    API->>DB: Conditional UPDATE products SET stock = stock - qty WHERE stock >= qty
    alt Insufficient Stock or Invalid Coupon
        DB-->>API: Rollback entire transaction
        API-->>C: 400 Bad Request (no partial mutations)
    else All Checks Pass
        API->>DB: Create Order + OrderItems + Payment(PENDING) + InventoryMovements + Admin Notifications
        API->>DB: Clear CartItems & Commit
        DB-->>API: Order Snapshot
        API-->>C: 201 Created (Order Confirmation)
    end
```
