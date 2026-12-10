# Event Ticket Booking System — TDD Kata

A full-stack Event Ticket Booking System built strictly following **Test-Driven Development (RED -> GREEN -> REFACTOR)** with clean, layered architecture.

## Tech Stack

- **Backend**: Node.js, TypeScript, Express, Prisma ORM, SQLite (`dev.db`), JWT, bcrypt
- **Frontend**: React, Vite, Tailwind CSS, React Router
- **Testing**: Vitest, Supertest, React Testing Library

## Folder Structure

```text
backend/
  prisma/schema.prisma
  src/
    controllers/
    middleware/
    routes/
    services/
    utils/
  tests/
frontend/
  src/
    api/
    components/
    context/
    pages/
prompts/
README.md
```

## Setup & Running Locally

### 1. Backend

```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npm run dev
```

Backend runs on `http://localhost:4000`.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173` and proxies `/api` requests to `http://localhost:4000`.

## Running Tests

### Backend (Vitest + Supertest + SQLite file `test.db`)

```bash
cd backend
npm test
```

### Frontend (Vitest + React Testing Library)

```bash
cd frontend
npm test
```

## API Endpoints

- `POST /api/auth/register` — Register user (`USER` or `ADMIN`)
- `POST /api/auth/login` — Authenticate and receive JWT
- `GET /api/auth/me` — Get current authenticated user
- `GET /api/events` — List upcoming events sorted by `dateTime` ascending
- `GET /api/events/:id` — Get single event details
- `POST /api/events` — Create event (`ADMIN` only, unique `eventCode`)
- `GET /api/bookings` — List authenticated user's bookings
- `POST /api/bookings` — Book tickets atomically (`prisma.$transaction`)
- `PATCH /api/bookings/:id/cancel` — Cancel own booking before event starts and restore seats (`prisma.$transaction`)
