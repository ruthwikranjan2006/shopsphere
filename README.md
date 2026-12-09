# ShopSphere

ShopSphere is a full-stack e-commerce web application built with React, Vite, Tailwind CSS, Node.js, Express, Prisma, and PostgreSQL.

## Technology Stack

- **Frontend:** React 19, Vite, Tailwind CSS, React Router, React Context API, Axios, Lucide React
- **Backend:** Node.js, Express.js, Helmet, CORS, Morgan, dotenv
- **Database:** PostgreSQL, Prisma ORM

## Project Structure

```text
ShopSphere/
├── frontend/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── layouts/
│       ├── pages/
│       │   ├── customer/
│       │   ├── admin/
│       │   └── auth/
│       ├── context/
│       ├── hooks/
│       ├── services/
│       ├── utils/
│       ├── App.jsx
│       └── main.jsx
├── backend/
│   ├── prisma/
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── routes/
│       ├── services/
│       ├── validators/
│       ├── utils/
│       ├── app.js
│       └── server.js
└── documentation/
    ├── requirements.md
    ├── architecture.md
    ├── er-diagram/
    ├── api-documentation.md
    └── testing-report.md
```

## Prerequisites

- Node.js v20+ (tested on v24.18.0)
- npm v10+
- PostgreSQL 15+ (local instance running on `localhost:5432`)

## Environment Setup

1. Backend environment:
   Copy `backend/.env.example` to `backend/.env` and update `DATABASE_URL` and `JWT_SECRET`.

2. Frontend environment:
   Copy `frontend/.env.example` to `frontend/.env` and verify `VITE_API_BASE_URL`.

## Installation & Running Locally

### Backend
```bash
cd backend
npm install
npx prisma generate
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Documentation

- [Requirements](documentation/requirements.md)
- [Architecture](documentation/architecture.md)
- [API Documentation](documentation/api-documentation.md)
- [ER Diagram](documentation/er-diagram/README.md)
- [Testing Report](documentation/testing-report.md)
