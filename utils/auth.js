const crypto = require('crypto');
const { hashToken } = require('./crypto');

const COOKIE_NAME = 'sp_session';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

/** Extracts only the session cookie value without decoding unrelated cookies. */
function getSessionCookie(headerValue) {
  if (!headerValue) return null;
  const prefix = `${COOKIE_NAME}=`;
  for (const part of headerValue.split(';')) {
    const trimmed = part.trim();
    if (!trimmed.startsWith(prefix)) continue;
    const raw = trimmed.slice(prefix.length);
    try { return decodeURIComponent(raw); } catch { return raw; }
  }
  return null;
}

function cookieOpts() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/'
  };
}

function setSessionCookie(res, token) {
  res.cookie(COOKIE_NAME, token, { ...cookieOpts(), maxAge: SESSION_TTL_MS });
}

function clearSessionCookie(res) {
  res.clearCookie(COOKIE_NAME, cookieOpts());
}

/** Creates a PostgreSQL session row and returns the raw cookie token. */
async function createSession(pool, userId) {
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await pool.query(
    'INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)',
    [hashToken(token), userId, expiresAt]
  );
  return token;
}

/** Deletes a PostgreSQL session row by its raw token. */
async function deleteSession(pool, rawToken) {
  if (!rawToken) return;
  await pool.query('DELETE FROM sessions WHERE token_hash = $1', [hashToken(rawToken)]);
}

/** Attaches req.user and req.sessionToken when a valid session cookie is sent. */
function attachUser(pool) {
  return async (req, res, next) => {
    req.user = null;
    req.sessionToken = null;
    const rawToken = getSessionCookie(req.headers.cookie);
    if (!rawToken) return next();
    try {
      const { rows } = await pool.query(
        `SELECT u.id, u.name, u.email, u.role, u.message, u.created_at
         FROM sessions s JOIN users u ON u.id = s.user_id
         WHERE s.token_hash = $1 AND s.expires_at > NOW()`,
        [hashToken(rawToken)]
      );
      if (!rows.length) {
        clearSessionCookie(res);
        return next();
      }
      req.user = rows[0];
      req.sessionToken = rawToken;
      return next();
    } catch (err) {
      return next(err);
    }
  };
}

function requireAuth(req, res, next) {
  return req.user ? next() : res.redirect('/login');
}

function requireApiAuth(req, res, next) {
  return req.user ? next() : res.status(401).json({ error: 'Authentication required' });
}

function requireAdminApi(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Authentication required' });
  return req.user.role === 'admin' ? next() : res.status(403).json({ error: 'Admin access required' });
}

module.exports = {
  COOKIE_NAME,
  SESSION_TTL_MS,
  getSessionCookie,
  setSessionCookie,
  clearSessionCookie,
  createSession,
  deleteSession,
  attachUser,
  requireAuth,
  requireApiAuth,
  requireAdminApi
};
