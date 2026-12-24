# SkillPilot Day 7 - Express.js Portfolio with PostgreSQL Users Table

A personal portfolio built with **Express.js** and a **PostgreSQL** `users` table (via `pg`).

## Files

- `server.js` — Express server, portfolio pages, contact form persistence, and `/api/users` CRUD API
- `db/schema.sql` — PostgreSQL `users` table DDL
- `db/pool.js` — `pg.Pool` configuration and `initDb()` schema initializer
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

3. Start the server (automatically creates the `users` table if missing):

   ```bash
   npm start
   ```

Open `http://localhost:3000`.

## Routes

- `GET /` — Home page
- `GET /about` — About, experience, and skills
- `GET /projects` — Projects list
- `GET /users` — HTML table of rows stored in PostgreSQL `users`
- `GET /contact` — Contact links and form
- `POST /contact` — Saves/updates visitor details and message in PostgreSQL `users`
- `GET /api/portfolio` — Portfolio data as JSON
- `GET /api/users` — List all users
- `GET /api/users/:id` — Get a single user by ID
- `POST /api/users` — Create a user (`201`, `409` on duplicate email)
- `PUT /api/users/:id` — Update a user (`404` if not found)
- `DELETE /api/users/:id` — Delete a user (`404` if not found)
