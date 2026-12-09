# ShopSphere — Functional & Non-Functional Requirements

## 1. User Roles

1. **Guest** — Browse catalog, search, filter, view product details, register, and log in.
2. **Customer** — Manage profile and addresses, manage cart and wishlist, apply coupons, place Cash on Delivery orders, track/cancel eligible orders, and submit product reviews.
3. **Administrator** — Manage products, categories, inventory, orders, customers, coupons, review moderation, notifications, and sales/inventory reports.

## 2. Core Functional Modules

- Authentication & Authorization (JWT, bcrypt, expiring password reset tokens, RBAC)
- Product Catalog, Categories, Search, Filtering, Sorting & Pagination
- Shopping Cart & Wishlist
- Checkout, Coupons & Cash on Delivery Order Processing
- Inventory Management & Audit Movements
- Reviews & Moderation
- Administrator Dashboard, Notifications & CSV Reports

## 3. Non-Functional Requirements

- **Security:** Helmet headers, CORS restriction, rate limiting, backend input validation, resource ownership enforcement, hashed passwords, non-leaking error responses.
- **Reliability:** Transactional checkout and inventory updates via Prisma transactions; prevention of negative inventory and concurrent overselling.
- **Usability & Responsiveness:** Minimalist, accessible UI responsive across desktop, laptop, tablet, and mobile viewports.
