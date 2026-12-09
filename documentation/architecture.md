# ShopSphere — System Architecture

## 1. Architectural Overview

ShopSphere follows a decoupled three-tier client-server architecture:

1. **Presentation Layer (`frontend/`):** React SPA bundled with Vite, styled with Tailwind CSS, routed with React Router, state-managed with React Context API, and communicating over HTTP/JSON via Axios.
2. **Application Layer (`backend/`):** Node.js + Express REST API organized into routes, controllers, services, validators, middleware, and utilities.
3. **Data Layer (`PostgreSQL` + `Prisma ORM`):** Relational PostgreSQL database accessed exclusively through Prisma Client with schema migrations and transactional guarantees.

## 2. Initial System Architecture Diagram

```mermaid
flowchart LR
    User["Guest / Customer / Admin Browser"] -->|"HTTPS / HTTP"| Frontend["React + Vite SPA (Tailwind, Router, Context, Axios)"]
    Frontend -->|"REST JSON (/api/*)"| Proxy["Vite Dev Proxy / API Gateway"]
    Proxy -->|"Express Middleware (Helmet, CORS, Auth, Validation)"| API["Express.js Controllers & Services"]
    API -->|"Prisma ORM Queries & Transactions"| DB[("PostgreSQL Database")]
```

## 3. Backend Layering Rules

- **Routes (`src/routes/`):** Map HTTP endpoints to validation middleware, auth guards, and controller handlers. No business logic.
- **Controllers (`src/controllers/`):** Parse requests, delegate to services, and return standardized JSON payloads.
- **Services (`src/services/`):** Contain domain logic and Prisma database transactions.
- **Middleware (`src/middleware/`):** Authentication, role-based access control, rate limiting, and centralized error handling.
- **Validators (`src/validators/`):** Validate request body, query, and parameter schemas before controllers execute.
