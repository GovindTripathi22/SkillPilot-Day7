const express = require('express');
const { pool } = require('../db/pool');
const { registerUser, authenticateUser } = require('../utils/authService');
const {
  setSessionCookie,
  clearSessionCookie,
  createSession,
  deleteSession,
  requireApiAuth
} = require('../utils/auth');

const router = express.Router();

/** POST /api/auth/register - Creates a user account and starts a session. */
router.post('/register', async (req, res, next) => {
  try {
    const result = await registerUser(pool, req.body);
    if (result.error) return res.status(result.status).json({ error: result.error });
    setSessionCookie(res, await createSession(pool, result.user.id));
    return res.status(201).json({ user: result.user });
  } catch (err) {
    return next(err);
  }
});

/** POST /api/auth/login - Authenticates credentials and sets session cookie. */
router.post('/login', async (req, res, next) => {
  try {
    const result = await authenticateUser(pool, req.body);
    if (result.error) return res.status(result.status).json({ error: result.error });
    setSessionCookie(res, await createSession(pool, result.user.id));
    return res.json({ user: result.user });
  } catch (err) {
    return next(err);
  }
});

/** POST /api/auth/logout - Revokes the current session and clears cookie. */
router.post('/logout', async (req, res, next) => {
  try {
    await deleteSession(pool, req.sessionToken);
    clearSessionCookie(res);
    return res.json({ message: 'Logged out' });
  } catch (err) {
    return next(err);
  }
});

/** GET /api/auth/me - Returns the authenticated user. */
router.get('/me', requireApiAuth, (req, res) => res.json({ user: req.user }));

module.exports = router;
