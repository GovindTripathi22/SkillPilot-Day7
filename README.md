# SkillPilot Day 7 - Express.js Portfolio with PostgreSQL & Auth Dashboard

Personal portfolio built with **Express.js** and **PostgreSQL** (`pg`), featuring session-based login/logout, `scrypt` password hashing, and a protected `/dashboard`.

## Structure

- `server.js` — Express app, HTML auth routes (`/login`, `/register`, `/logout`), protected `/dashboard`, error handlers, and `startServer`
- `utils/auth.js` — Targeted session cookie extraction, PostgreSQL sessions (`createSession`, `deleteSession`), and auth middleware
- `utils/crypto.js` — `scrypt` password hashing, random-salt dummy timing mitigation, and token hashing
- `utils/authService.js` — Shared `registerUser` and `authenticateUser` logic for HTML & JSON routes
- `utils/format.js` — `escapeHtml`, `parseId`, `normalizeEmail`, `isValidEmail`
- `utils/errorHandlers.js` — 404 and centralized error-handling middleware
- `routes/pages.js` — Portfolio pages (`/`, `/about`, `/projects`, `/contact`) and `/api/portfolio`
- `routes/authApi.js` — JSON auth API (`/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`)
- `routes/users.js` — Protected PostgreSQL `/api/users` CRUD API
- `views/layout.js`, `views/siteViews.js`, `views/authViews.js`, `views/dashboardView.js` — HTML templates
- `data/portfolio.js` — Portfolio content
- `db/schema.sql`, `db/pool.js` — PostgreSQL `users` & `sessions` schema, pool, and optional env-driven admin seeding

## Setup & Run

1. `npm install`
2. Copy `.env.example` to `.env` and set `DATABASE_URL` (optional: `NODE_ENV=production`, `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`).
3. `npm start` (auto-creates/migrates `users` and `sessions` tables).

## Key Routes

- Pages: `/`, `/about`, `/projects`, `/contact`, `/login`, `/register`, `/logout` (`POST`), `/dashboard` (protected), `/users` (redirects to `/dashboard`)
- Auth API: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- Data API: `GET /api/portfolio`, `GET/POST /api/users` (`admin`), `GET/PUT/DELETE /api/users/:id` (`admin` or self)
