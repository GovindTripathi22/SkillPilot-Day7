require('dotenv').config();
const express = require('express');
const path = require('path');
const { pool, initDb } = require('./db/pool');
const { registerUser, authenticateUser } = require('./utils/authService');
const {
  setSessionCookie, clearSessionCookie, createSession, deleteSession, attachUser, requireAuth
} = require('./utils/auth');
const { notFoundHandler, errorHandler } = require('./utils/errorHandlers');
const { renderLoginForm, renderRegisterForm } = require('./views/authViews');
const { renderDashboard } = require('./views/dashboardView');
const pageRoutes = require('./routes/pages');
const authApiRoutes = require('./routes/authApi');
const userRoutes = require('./routes/users');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(attachUser(pool));

/** GET /login - Displays the login form or redirects signed-in users. */
app.get('/login', (req, res) => {
  if (req.user) return res.redirect('/dashboard');
  const notice = req.query.loggedOut === '1' ? 'You have been logged out.' : '';
  return res.send(renderLoginForm({ notice }, req.user));
});

/** POST /login - Verifies credentials, creates a session, redirects to /dashboard. */
app.post('/login', async (req, res, next) => {
  try {
    const result = await authenticateUser(pool, req.body);
    if (result.error) return res.status(result.status).send(renderLoginForm(result, req.user));
    setSessionCookie(res, await createSession(pool, result.user.id));
    return res.redirect('/dashboard');
  } catch (err) {
    return next(err);
  }
});

/** GET /register - Displays the registration form. */
app.get('/register', (req, res) => (
  req.user ? res.redirect('/dashboard') : res.send(renderRegisterForm({}, req.user))
));

/** POST /register - Creates a user account and signs in. */
app.post('/register', async (req, res, next) => {
  try {
    const result = await registerUser(pool, req.body);
    if (result.error) return res.status(result.status).send(renderRegisterForm(result, req.user));
    setSessionCookie(res, await createSession(pool, result.user.id));
    return res.redirect('/dashboard');
  } catch (err) {
    return next(err);
  }
});

/** POST /logout - Removes session from PostgreSQL and clears cookie. */
app.post('/logout', async (req, res, next) => {
  try {
    await deleteSession(pool, req.sessionToken);
    clearSessionCookie(res);
    return res.redirect('/login?loggedOut=1');
  } catch (err) {
    return next(err);
  }
});

/** GET /dashboard - Protected portfolio dashboard with PostgreSQL users table. */
app.get('/dashboard', requireAuth, async (req, res, next) => {
  try {
    const q = 'SELECT id, name, email, role, message, created_at FROM users ORDER BY created_at DESC';
    const usersRows = req.user.role === 'admin' ? (await pool.query(q)).rows : [req.user];
    return res.send(renderDashboard(req.user, usersRows));
  } catch (err) {
    return next(err);
  }
});

app.get('/users', (req, res) => res.redirect('/dashboard'));
app.use('/', pageRoutes);
app.use('/api/auth', authApiRoutes);
app.use('/api/users', userRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

async function startServer() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set.');
  await initDb();
  return app.listen(PORT, () => console.log(`Portfolio server running at http://localhost:${PORT}`));
}

if (require.main === module) {
  startServer().catch((err) => { console.error(err.message); process.exit(1); });
}

module.exports = { app, startServer };
