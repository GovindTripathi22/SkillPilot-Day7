# SkillPilot Day 7 - Express.js Portfolio with PostgreSQL & Auth Dashboard

A personal portfolio built with **Express.js** and **PostgreSQL** (`pg`), featuring session-based login/logout, password hashing (`crypto.scrypt`), and a protected portfolio dashboard.

## Files

- `server.js` — Express server, portfolio pages, login/logout/register routes, protected `/dashboard`, contact form persistence, and REST APIs
- `utils/auth.js` — Password hashing (`scrypt`), SHA-256 hashed PostgreSQL sessions, cookie helpers, and auth/role middleware
- `db/schema.sql` — PostgreSQL `users` and `sessions` table DDL
- `db/pool.js` — `pg.Pool` configuration, `initDb()` schema initializer, and optional env-driven admin seeding
- `public/style.css` — Minimal stylesheet
- `.env.example` — Environment variable template

## Setup & Run Locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and set `DATABASE_URL` to your PostgreSQL instance:

   ```bash
   PORT=3000
   DATABASE_URL=postgresql://postgres:postgres@localhost:5432/skillpilot_portfolio
   ```

   Optional variables:
   - `NODE_ENV=production` — marks session cookies `Secure` (use over HTTPS).
   - `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` — seeds an initial `admin` user on startup if that email does not exist (no hardcoded default password is used).

3. Start the server (automatically creates/migrates `users` and `sessions` tables):

   ```bash
   npm start
   ```

Open `http://localhost:3000`.

## Routes

### Portfolio Pages
- `GET /` — Home page (shows `Login` when signed out, `Dashboard` and `Logout` when signed in)
- `GET /about` — About, experience, and skills
- `GET /projects` — Projects list
- `GET /contact` — Contact links and form
- `POST /contact` — Saves/updates visitor details and message in PostgreSQL `users` (never overwrites registered user accounts)
- `GET /dashboard` — Protected portfolio dashboard (profile, logout button, portfolio summary, and full `users` table for `admin` or own account row for `user`)
- `GET /users` — Redirects to `/dashboard`

### Auth Routes (HTML & JSON)
- `GET /login`, `POST /login` — Sign in with email and password (redirects to `/dashboard`)
- `GET /register`, `POST /register` — Create a `user` account and start a session
- `POST /logout` — Deletes the session from PostgreSQL, clears cookie, redirects to `/login?loggedOut=1`
- `POST /api/auth/register` — Register via JSON (`201`, `400`, `409`)
- `POST /api/auth/login` — Login via JSON (`200`, `400`, `401`)
- `POST /api/auth/logout` — Logout via JSON (`200`)
- `GET /api/auth/me` — Returns the current authenticated user (`401` if signed out)

### Portfolio & Users API
- `GET /api/portfolio` — Public portfolio data as JSON
- `GET /api/users` — List all users (`admin` only)
- `GET /api/users/:id` — Get a user (`admin` or self)
- `POST /api/users` — Create a user (`admin` only, `201`, `409` on duplicate email)
- `PUT /api/users/:id` — Update a user (`admin` or self; only `admin` can change `role`)
- `DELETE /api/users/:id` — Delete a user (`admin` or self)
