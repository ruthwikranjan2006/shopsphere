# ShopSphere — API Documentation

Base URL: `http://localhost:5000/api`

## Standard Response Envelope

```json
{
  "success": true,
  "message": "Human-readable status message",
  "data": {}
}
```

Errors return `success: false`, `message`, and optional `errors` array:

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": [
    { "location": "body", "field": "email", "message": "Valid email address is required." }
  ]
}
```

## Authentication & Authorization

Protected routes require header:
`Authorization: Bearer <jwt_token>`

Roles:
- `CUSTOMER`: Accesses own profile, addresses, cart, wishlist, checkout, orders, payments, and eligible reviews.
- `ADMIN`: Full access to administrative product, category, inventory, order, customer, coupon, review moderation, notification, and report endpoints.

---

## Endpoint Groups

### 1. Health (`/api/health`)
- `GET /api/health` — Verify backend and PostgreSQL connectivity.

### 2. Authentication (`/api/auth`)
- `POST /api/auth/register` — Register a new customer (`{ name, email, password }`).
- `POST /api/auth/login` — Authenticate and receive JWT (`{ email, password }`).
- `POST /api/auth/logout` — Stateless logout confirmation.
- `GET /api/auth/me` — Get current authenticated user (`Bearer`).
- `POST /api/auth/forgot-password` — Request an expiring password reset token (`{ email }`).
- `POST /api/auth/reset-password` — Reset password using expiring token (`{ token, newPassword }`).

### 3. Users (`/api/users`)
- `GET /api/users/me` — Get authenticated profile.
- `PATCH /api/users/me` — Update `name` or `email` only (role/status changes rejected).
- `PATCH /api/users/me/password` — Update password (`{ currentPassword, newPassword }`).
- `GET /api/users` *(ADMIN)* — List/search customers (`?q=&status=&page=&limit=`).
- `GET /api/users/:id` *(ADMIN)* — View customer detail with addresses & recent orders.
- `PATCH /api/users/:id/status` *(ADMIN)* — Update customer `accountStatus` (`ACTIVE` | `SUSPENDED`).

### 4. Addresses (`/api/addresses`)
- `GET /api/addresses` — List authenticated customer addresses.
- `POST /api/addresses` — Create address (`fullName, phone, addressLine, city, state, postalCode, country, addressType, isDefault`).
- `PATCH /api/addresses/:id` — Update owned address.
- `DELETE /api/addresses/:id` — Delete owned address.

### 5. Categories (`/api/categories`)
- `GET /api/categories` — List categories with product counts.
- `GET /api/categories/:idOrSlug` — Get category by UUID or slug.
- `POST /api/categories` *(ADMIN)* — Create category.
- `PATCH /api/categories/:id` *(ADMIN)* — Update category.
- `DELETE /api/categories/:id` *(ADMIN)* — Delete empty category (`409` if products exist).

### 6. Products (`/api/products`)
- `GET /api/products` — Browse published products (`?q=&category=&minPrice=&maxPrice=&inStock=&featured=&sort=&page=&limit=`).
- `GET /api/products/admin` *(ADMIN)* — List all products across `DRAFT`, `PUBLISHED`, `ARCHIVED`.
- `GET /api/products/:id` — Product details with images and approved reviews.
- `POST /api/products` *(ADMIN)* — Create product, images, and initial `InventoryMovement`.
- `PATCH /api/products/:id` *(ADMIN)* — Update product details and record stock adjustments.
- `PATCH /api/products/:id/status` *(ADMIN)* — Update product status (`DRAFT` | `PUBLISHED` | `ARCHIVED`).
- `DELETE /api/products/:id` *(ADMIN)* — Delete product without order history (`409` if ordered).

### 7. Cart (`/api/cart`)
- `GET /api/cart` — Get cart items and server-calculated totals.
- `POST /api/cart/items` — Add item (`{ productId, quantity }`).
- `PATCH /api/cart/items/:productId` — Update item quantity (`{ quantity }`).
- `DELETE /api/cart/items/:productId` — Remove item from cart.
- `DELETE /api/cart` — Clear all items in cart.

### 8. Wishlist (`/api/wishlist`)
- `GET /api/wishlist` — Get saved wishlist items.
- `POST /api/wishlist/items` — Save product (`{ productId }`).
- `DELETE /api/wishlist/items/:productId` — Remove saved item.
- `POST /api/wishlist/items/:productId/move-to-cart` — Move available item to cart.

### 9. Coupons (`/api/coupons`)
- `POST /api/coupons/validate` — Validate coupon code against subtotal (`{ code, subtotal? }`).
- `GET /api/coupons` *(ADMIN)* — List all coupons.
- `POST /api/coupons` *(ADMIN)* — Create coupon.
- `PATCH /api/coupons/:id` *(ADMIN)* — Update coupon.
- `DELETE /api/coupons/:id` *(ADMIN)* — Delete coupon.

### 10. Checkout (`/api/checkout`)
- `POST /api/checkout/preview` — Server-side calculation of subtotal, coupon discount, shipping, and payable total (`{ couponCode? }`).
- `POST /api/checkout` — Transactional COD order creation (`{ addressId, couponCode?, paymentMethod: "CASH_ON_DELIVERY" }`). Atomically validates & deducts stock, records snapshots, creates payment (`PENDING`), logs `InventoryMovement`, notifies admins, and clears cart.

### 11. Orders (`/api/orders`)
- `GET /api/orders/my` — Customer order history.
- `GET /api/orders` *(ADMIN)* — All orders with search & status filters.
- `GET /api/orders/:id` — Order detail (by UUID or order number, ownership checked).
- `POST /api/orders/:id/cancel` — Cancel eligible (`PENDING`/`CONFIRMED`) customer order and restore stock idempotently.
- `PATCH /api/orders/:id/status` *(ADMIN)* — Update order status (`PENDING` | `CONFIRMED` | `PROCESSING` | `SHIPPED` | `DELIVERED` | `CANCELLED`).

### 12. Payments (`/api/payments`)
- `GET /api/payments` *(ADMIN)* — List payment records.
- `GET /api/payments/order/:orderId` — Get payment record for an order (ownership checked).
- `PATCH /api/payments/order/:orderId` *(ADMIN)* — Record COD payment collection (`PAID` | `FAILED` | `REFUNDED`).

### 13. Inventory (`/api/inventory`)
- `GET /api/inventory` *(ADMIN)* — View stock levels (`?lowStock=true&threshold=5&q=`).
- `GET /api/inventory/movements` *(ADMIN)* — View stock movement audit log.
- `POST /api/inventory/:productId/adjust` *(ADMIN)* — Adjust stock (`{ quantityChange, movementType, reason }`).

### 14. Reviews (`/api/reviews`)
- `GET /api/reviews/product/:productId` — List `APPROVED` reviews for a product.
- `POST /api/reviews` — Submit review for a purchased product (`{ productId, rating, comment }`).
- `GET /api/reviews` *(ADMIN)* — List all reviews (`?status=`).
- `PATCH /api/reviews/:id/moderate` *(ADMIN)* — Moderate review (`APPROVED` | `HIDDEN` | `PENDING`).

### 15. Notifications (`/api/notifications`)
- `GET /api/notifications` *(ADMIN)* — List admin notifications & unread count.
- `PATCH /api/notifications/:id/read` *(ADMIN)* — Mark single notification read.
- `PATCH /api/notifications/read-all` *(ADMIN)* — Mark all notifications read.

### 16. Admin Reports (`/api/admin/reports`)
- `GET /api/admin/reports/overview` *(ADMIN)* — Dashboard KPIs, recent orders, low-stock alerts, and best sellers.
- `GET /api/admin/reports/sales` *(ADMIN)* — Sales & orders report (`?startDate=&endDate=`).
- `GET /api/admin/reports/products` *(ADMIN)* — Product performance report.
- `GET /api/admin/reports/low-stock` *(ADMIN)* — Low-stock products report (`?threshold=5`).
- `GET /api/admin/reports/export` *(ADMIN)* — Download CSV export (`?report=sales|products|low-stock`).
