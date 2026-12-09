# ShopSphere — Production Deployment Guide

## 1. Deployment Architecture

- **Database:** Managed PostgreSQL (Render PostgreSQL, Neon, or VPS PostgreSQL 15+)
- **Backend API:** Render Web Service (`render.yaml` provided) or Node.js VPS behind Nginx/Caddy
- **Frontend SPA:** Vercel (`frontend/vercel.json` provided) or Cloudflare Pages (`frontend/public/_redirects` provided)

---

## 2. Database Setup & Backups

1. Provision a PostgreSQL database and copy its TLS connection string (`DATABASE_URL`).
2. Enable automated daily snapshots on your managed PostgreSQL provider (or configure `pg_dump` cron backups on VPS):
   ```bash
   pg_dump "$DATABASE_URL" --format=custom --file="shopsphere-backup-$(date +%F).dump"
   ```
3. Run production migrations from `backend/`:
   ```bash
   npx prisma migrate deploy
   ```
4. Provision the initial administrator account securely via environment variables (never commit real passwords):
   ```bash
   SEED_ADMIN_NAME="ShopSphere Admin" SEED_ADMIN_EMAIL="admin@yourdomain.com" SEED_ADMIN_PASSWORD="your-strong-password" npx prisma db seed
   ```

---

## 3. Backend Deployment (Render / VPS)

### Required Environment Variables (`backend/.env` or Host Secrets)

| Variable | Example / Notes |
| --- | --- |
| `NODE_ENV` | `production` |
| `PORT` | `5000` (or platform-assigned port) |
| `DATABASE_URL` | `postgresql://user:pass@host:5432/shopsphere?sslmode=require` |
| `JWT_SECRET` | Cryptographically random string (>= 32 characters) |
| `JWT_EXPIRES_IN` | `7d` |
| `CORS_ORIGIN` | `https://shopsphere.yourdomain.com` (comma-separated for multiple origins) |
| `FRONTEND_URL` | `https://shopsphere.yourdomain.com` (used for password reset links) |
| `SMTP_HOST` / `SMTP_PORT` | SMTP host and port (`587` or `465`) for Nodemailer password reset emails |
| `SMTP_USER` / `SMTP_PASS` | SMTP username and password / app key |
| `MAIL_FROM` | `"ShopSphere <no-reply@yourdomain.com>"` |

### Build & Start Commands (configured in `render.yaml`)

- **Build command:** `npm ci && npx prisma generate && npx prisma migrate deploy`
- **Start command:** `npm start`
- **Health check endpoint:** `GET /api/health` (`200 OK` with `"database": "connected"`)

> Note: `backend/src/server.js` validates `DATABASE_URL` and `JWT_SECRET` (>= 32 chars) on startup in `NODE_ENV=production`, and `app.set('trust proxy', 1)` enables accurate client IP rate-limiting behind reverse proxies.

---

## 4. Frontend Deployment (Vercel / Cloudflare Pages)

### Required Environment Variables

| Variable | Example |
| --- | --- |
| `VITE_API_BASE_URL` | `https://api.yourdomain.com/api` |
| `VITE_APP_NAME` | `ShopSphere` |

### Build Settings

- **Root directory:** `frontend`
- **Build command:** `npm ci && npm run build`
- **Output directory:** `dist`
- **SPA Routing:** Handled by [frontend/vercel.json](../../frontend/vercel.json) on Vercel and [frontend/public/_redirects](../../frontend/public/_redirects) on Cloudflare Pages.

---

## 5. Post-Deployment Verification Checklist

1. Confirm `GET https://<backend-domain>/api/health` returns `200 OK` and `"database": "connected"`.
2. Load `https://<frontend-domain>/` and verify catalog products and categories load with zero console errors.
3. Register a test customer, sign in, add an item to cart, apply a coupon, and place a COD order.
4. Sign in with the provisioned admin account, open `/admin`, verify dashboard analytics, order status updates, and protected route enforcement.
