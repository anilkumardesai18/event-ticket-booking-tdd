# TDD Kata Prompts Log

This folder records the structured TDD prompts and workflow followed for the Event Ticket Booking System kata:

1. **Repository & Stack Initialization**: Initialize Node.js + TypeScript + Express + Prisma + SQLite (`dev.db`) backend and React + Vite + Tailwind frontend.
2. **Auth Feature (RED -> GREEN)**:
   - Write failing Supertest specs for `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`.
   - Implement `authService`, `authController`, `authRoutes`, `jwt` utils, and `authMiddleware`.
3. **Events Feature (RED -> GREEN)**:
   - Write failing Supertest specs for `POST /api/events` (ADMIN only, unique `eventCode`), `GET /api/events` (upcoming only, sorted ascending), and `GET /api/events/:id`.
   - Implement `eventService`, `eventController`, `eventRoutes`.
4. **Bookings & Cancellation Feature (RED -> GREEN)**:
   - Write failing Supertest specs for transactional booking (`totalPrice` snapshot, integer `>= 1` and `<= seatsAvailable`, no past events) and transactional cancellation (owner-only, before event starts, once-only, restores seats).
   - Implement `bookingService` using `prisma.$transaction`, `bookingController`, `bookingRoutes`.
5. **Frontend UI (RED -> GREEN)**:
   - Write failing React Testing Library tests for `EventsPage`, `LoginPage`, and `BookingsPage`.
   - Implement `client.ts`, `AuthContext.tsx`, `Navbar.tsx`, `EventCard.tsx`, and all pages.
