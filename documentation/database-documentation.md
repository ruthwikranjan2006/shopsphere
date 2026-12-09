# ShopSphere — Database Documentation

## 1. Overview

ShopSphere uses **PostgreSQL** with **Prisma ORM** (`backend/prisma/schema.prisma`). Every table uses UUID primary keys (`@db.Uuid`), explicit `snake_case` database column mappings, `Decimal(10, 2)` currency columns, and strict foreign-key referential integrity.

## 2. Schema & Integrity Rules

| Rule | Implementation |
| --- | --- |
| Primary keys | UUID v4 (`@id @default(uuid()) @db.Uuid`) on all 16 models |
| Unique identifiers | `users.email`, `categories.slug`, `products.sku`, `coupons.code`, `orders.order_number` |
| Duplicate prevention | `carts.user_id`, `wishlists.user_id`, `cart_items(cart_id, product_id)`, `wishlist_items(wishlist_id, product_id)`, `reviews(user_id, product_id)` |
| Non-negative inventory | PostgreSQL `CHECK (stock_quantity >= 0)` on `products` |
| Positive item quantities | PostgreSQL `CHECK (quantity > 0)` on `cart_items` and `order_items` |
| Rating bounds | PostgreSQL `CHECK (rating >= 1 AND rating <= 5)` on `reviews` |
| Order history preservation | `orders.user_id` and `order_items.product_id` use `ON DELETE RESTRICT`; `order_items` stores immutable `product_name`, `sku`, `unit_price`, and `line_total` snapshots; `orders` stores full shipping address and coupon snapshots |
| Duplicate stock restore prevention | `orders.stock_restored` boolean flag checked inside checkout/cancellation transactions |
| Inventory audit trail | Every stock initialization, restock, sale, cancellation restoration, and manual adjustment is recorded in `inventory_movements` |

## 3. Referential Action Policy

- **Cascade deletes:** `User -> Address / Cart / Wishlist / Notification`, `Product -> ProductImage / CartItem / WishlistItem`, `Cart -> CartItem`, `Wishlist -> WishlistItem`, `Order -> OrderItem / Payment`.
- **Restricted deletes:** `Category -> Product`, `User -> Order / Review`, `Product -> OrderItem / Review / InventoryMovement`.
- **Set Null:** `Coupon -> Order` (if a coupon is removed, `coupon_code_snapshot` preserves history).

## 4. Seed & Admin Provisioning

`backend/prisma/seed.js` seeds development categories, products, images, initial inventory movements, coupons, a sample customer (with address, cart, wishlist, order, payment, and review), and an administrator account.

Administrator credentials are **never** hardcoded in source control:
- Set `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` in `backend/.env` before seeding.
- If `SEED_ADMIN_PASSWORD` is omitted locally, `seed.js` generates a one-time random password at runtime and prints it to stdout only when creating the admin user.

## 5. Commands

```powershell
cd backend
npx prisma validate
npx prisma migrate dev --name init_shopsphere_schema
npx prisma db seed
```
