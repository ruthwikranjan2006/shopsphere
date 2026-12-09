# ShopSphere — API Documentation

## Response Format Convention

All endpoints return JSON in a consistent envelope:

```json
{
  "success": true,
  "message": "Human-readable status message",
  "data": {}
}
```

Errors return:

```json
{
  "success": false,
  "message": "Error summary",
  "errors": null
}
```

## Phase 1 Endpoints

### `GET /api/health`

Verifies backend API availability and PostgreSQL connectivity.

**Response (`200 OK` when database is connected, `503 Service Unavailable` when disconnected):**

```json
{
  "success": true,
  "message": "ShopSphere API and database are operational",
  "data": {
    "service": "shopsphere-backend",
    "environment": "development",
    "timestamp": "2026-12-09T09:45:00.000Z",
    "database": "connected"
  }
}
```

Full REST endpoint groups (`/api/auth`, `/api/users`, `/api/addresses`, `/api/categories`, `/api/products`, `/api/cart`, `/api/wishlist`, `/api/checkout`, `/api/orders`, `/api/payments`, `/api/inventory`, `/api/coupons`, `/api/reviews`, `/api/notifications`, `/api/admin/reports`) will be implemented and documented in **Phase 4**.
