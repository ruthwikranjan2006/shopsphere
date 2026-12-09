# ShopSphere — Testing Report

Testing entries are logged incrementally as each phase is implemented and verified.

## Phase 1 — Foundation Verification

| Test ID | Scenario | Status | Notes |
| --- | --- | --- | --- |
| P1-01 | Frontend Vite production build (`npm run build`) | Passed | Built `dist/` in 5.79s (`0` errors) |
| P1-02 | Backend Express startup & `/api/health` endpoint | Passed | Express listened on port 5000 and served `/api/health` |
| P1-03 | Frontend-to-backend Vite dev proxy (`http://localhost:5173/api/health`) | Passed | Proxied `/api/health` to Express backend |
| P1-04 | PostgreSQL connectivity via Prisma (`SELECT 1`) | Passed | Verified `GET /api/health` (`200`) and Vite proxy (`200`) with `"database": "connected"` |

## Phase 2 — UI/UX Design and Frontend Foundation

| Test ID | Scenario | Status | Notes |
| --- | --- | --- | --- |
| P2-01 | Frontend Vite production build (`npm run build`) | Passed | Built 1655 modules into `dist/` in `3.38s` with `0` errors |
| P2-02 | Route & component render verification (`verify-phase2.mjs`) | Passed | Rendered `31/31` routes (Customer, Auth, Admin, 404) with `0` runtime errors |
| P2-03 | Local product SVG asset verification | Passed | Verified `8/8` SVG product images exist in `frontend/public/images/products/` |
| P2-04 | Live Chrome visual & responsive screenshot review | Blocked | Chrome remote debugging not active (`DevToolsActivePort` not found); no browser screenshots captured |

## Phase 3 — Database Design and Prisma Implementation

| Test ID | Scenario | Status | Notes |
| --- | --- | --- | --- |
| P3-01 | Prisma schema validation (`npx prisma validate`) | Passed | All 16 models, enums, relations, and indexes valid |
| P3-02 | PostgreSQL migration (`init_shopsphere_schema`) | Passed | Applied schema + domain `CHECK` constraints (`npx prisma migrate status` up to date) |
| P3-03 | Seed operations & idempotency (`npx prisma db seed`) | Passed | Seeded all 16 models safely; verified re-running seed skips duplicate admin/records |
| P3-04 | Relationships & eager loading | Passed | Verified `Order -> User / Payment / OrderItem -> Product -> Category` joins |
| P3-05 | Unique & foreign key constraints | Passed | Verified `P2002` on duplicate email/SKU/coupon/cart item and `P2003`/FK restrict on invalid/referenced category |
| P3-06 | Non-negative inventory constraint | Passed | Verified `chk_products_stock_non_negative` rejects `stockQuantity: -1` |
| P3-07 | Prisma transaction rollback | Passed | Verified failed `$transaction` leaves zero partial rows |
