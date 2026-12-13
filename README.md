# Event Ticket Booking System — TDD Kata

![Node](https://img.shields.io/badge/Node-20-green) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue) ![React](https://img.shields.io/badge/React-18-61dafb) ![Prisma](https://img.shields.io/badge/Prisma-SQLite-2d3748) ![Tests](https://img.shields.io/badge/Tests-35_Passed-brightgreen)

A full-stack Event Ticket Booking System built strictly following **Test-Driven Development (RED -> GREEN -> REFACTOR)** with clean, layered architecture.

## Tech Stack

- **Backend**: Node.js, TypeScript, Express, Prisma ORM, SQLite (`dev.db`), JWT, bcrypt
- **Frontend**: React, Vite, Tailwind CSS, React Router
- **Testing**: Vitest, Supertest, React Testing Library

## Features

| Feature | Description |
| --- | --- |
| 🔐 Auth | Register & login with bcrypt-hashed passwords, JWT tokens, and `USER`/`ADMIN` roles |
| 🎟️ Events | Upcoming events listing sorted by date, with unique `eventCode` enforcement |
| 📅 Booking | Transactional ticket booking (`prisma.$transaction`) with seat decrement & `totalPrice` snapshot |
| ❌ Cancel | Owner-only cancellation before event starts, once-only, atomically restoring seats |
| 👑 Admin | Create, edit, delete events, and add seats (`POST /api/events/:id/add-seats`) |
| 🔍 Search & Filters | Case-insensitive `name`/`venue` search, category, date range, and price range filters |

## Screenshots

### Login
![Login](screenshots/01-login.png)

### Dashboard
![Dashboard](screenshots/02-dashboard.png)

### Booking
![Booking](screenshots/03-booking.png)

### Admin
![Admin](screenshots/04-admin.png)

### Prisma Studio
![Prisma Studio](screenshots/05-prisma-studio.png)

## Demo Credentials

- **Admin**: `anilkumardesau18@gmail.com` / `445566`
- **User**: `user@example.com` / `445566`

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

## My AI Usage

Built with AI assistance (Google Antigravity). Full session history in `prompts/` folder.

### Tools Used
- **Google Antigravity** (AI coding assistant): Used for TDD, backend API, frontend, tests, debugging, and test verification.
- **Meta AI**: Used for planning, understanding assessment requirements, verifying checklist against the assessment PDF, and interview prep.

### How It Was Used
- **Strict TDD Workflow (Antigravity)**: Prompted Antigravity to write failing Vitest + Supertest and React Testing Library specs first (`RED`), verify failures, implement minimal clean-architecture layers (`routes -> controllers -> services -> Prisma`), and verify passing tests (`GREEN`) before committing.
- **Database & Transaction Design (Antigravity)**: Used Prisma ORM with SQLite (`dev.db` for development, `test.db` for integration tests) and `prisma.$transaction` for atomic seat reservation and cancellation.
- **Frontend & Spec Alignment (Antigravity)**: Generated React + Tailwind components and updated endpoints/UI controls to match the exact API specification.
- **Planning & Assessment Verification (Meta AI)**: Used Meta AI to plan the project structure, break down assessment requirements, verify the final checklist against the assessment PDF, and prepare for the interview discussion.

### Reflection
- AI helped me move fast, but I verified every test and business rule myself. All business rules were tested with TDD.
- Enforcing **RED → GREEN** commits caught subtle issues early—such as Express route ordering (`/api/events/search` before `/api/events/:id`) and concurrent `fetch` state resets in `EventsPage` when refreshing seat counts after booking.
- Keeping controllers thin and business rules inside service functions made validation, error handling (`{ "message": "..." }`), and unit/integration testing straightforward.

## Final Test Report

### Backend (`cd backend && npm test`)

```text
 RUN  v2.1.9 D:/Incubyte/backend

 ✓ tests/events.test.ts (12 tests) 14656ms
 ✓ tests/bookings.test.ts (11 tests) 16094ms
 ✓ tests/auth.test.ts (7 tests) 12870ms

 Test Files  3 passed (3)
      Tests  30 passed (30)
```

### Frontend (`cd frontend && npm test`)

```text
 RUN  v2.1.9 D:/Incubyte/frontend

 ✓ src/pages/BookingsPage.test.tsx (1 test) 346ms
 ✓ src/pages/EventsPage.test.tsx (3 tests) 680ms
 ✓ src/pages/LoginPage.test.tsx (1 test) 745ms

 Test Files  3 passed (3)
      Tests  5 passed (5)
```
### "Note: Live demo on Render uses ephemeral SQLite, data resets on redeploy — this is expected for kata. Local development data persists."
