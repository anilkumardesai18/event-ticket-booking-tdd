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

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register user (`USER` or `ADMIN`) |
| `POST` | `/api/auth/login` | Public | Authenticate and receive JWT |
| `GET` | `/api/auth/me` | Authenticated | Get current authenticated user |
| `GET` | `/api/events` | Public | List upcoming events sorted by `dateTime` ascending |
| `GET` | `/api/events/search` | Public | Search upcoming events (`name`, `venue`, `category`, `from`, `to`, `minPrice`, `maxPrice`) |
| `GET` | `/api/events/:id` | Public | Get single event details |
| `POST` | `/api/events` | Admin | Create event (unique `eventCode`) |
| `PUT` | `/api/events/:id` | Admin | Update event fields (unique `eventCode`) |
| `DELETE` | `/api/events/:id` | Admin | Delete event |
| `POST` | `/api/events/:id/add-seats` | Admin | Increment `seatsAvailable` (`{ seats }`, integer >= 1) |
| `POST` | `/api/events/:id/book` | Authenticated | Book tickets atomically (`{ tickets }`, `prisma.$transaction`) |
| `GET` | `/api/bookings/me` | Authenticated | List authenticated user's bookings |
| `POST` | `/api/bookings/:id/cancel` | Owner | Cancel booking before event starts and restore seats (`prisma.$transaction`) |
