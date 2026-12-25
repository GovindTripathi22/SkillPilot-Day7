const crypto = require('crypto');
const { promisify } = require('util');

const scryptAsync = promisify(crypto.scrypt);

const COOKIE_NAME = 'sp_session';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const KEY_LENGTH = 64;
const DUMMY_SALT = '00000000000000000000000000000000';
const DUMMY_KEY = Buffer.alloc(KEY_LENGTH);

/**
 * Hashes a plain-text password using Node's built-in scrypt with a random salt.
 * @param {string} password
 * @returns {Promise<string>} Format: scrypt$<saltHex>$<hashHex>
 */
async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = await scryptAsync(password, salt, KEY_LENGTH);
  return `scrypt$${salt}$${derived.toString('hex')}`;
}

/**
 * Verifies a plain-text password against a stored scrypt hash using constant-time comparison.
 * Falls back to a dummy scrypt computation when no hash is stored to reduce timing variance.
 * @param {string} password
 * @param {string | null | undefined} storedHash
 * @returns {Promise<boolean>}
 */
async function verifyPassword(password, storedHash) {
  if (typeof storedHash !== 'string' || !storedHash.startsWith('scrypt$')) {
    await scryptAsync(password, DUMMY_SALT, KEY_LENGTH);
    crypto.timingSafeEqual(DUMMY_KEY, DUMMY_KEY);
    return false;
  }

  const parts = storedHash.split('$');
  if (parts.length !== 3) {
    return false;
  }

  const [, salt, hexKey] = parts;
  const expected = Buffer.from(hexKey, 'hex');
  if (expected.length !== KEY_LENGTH) {
    return false;
  }

  const derived = await scryptAsync(password, salt, KEY_LENGTH);
  return crypto.timingSafeEqual(expected, derived);
}

/**
 * Generates an opaque 256-bit random session token.
 * @returns {string}
 */
function generateSessionToken() {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Computes the SHA-256 hex digest of a session token for database storage.
 * @param {string} token
 * @returns {string}
 */
function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

/**
 * Parses a Cookie request header into a plain key-value object.
 * @param {string | undefined} headerValue
 * @returns {Record<string, string>}
 */
function parseCookies(headerValue) {
  const cookies = {};
  if (!headerValue) return cookies;

  for (const part of headerValue.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    if (!key) continue;
    const rawVal = part.slice(idx + 1).trim();
    try {
      cookies[key] = decodeURIComponent(rawVal);
    } catch {
      cookies[key] = rawVal;
    }
  }
  return cookies;
}

/**
 * Writes the HttpOnly session cookie onto the HTTP response.
 * @param {import('express').Response} res
 * @param {string} token
 */
function setSessionCookie(res, token) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: SESSION_TTL_MS,
    path: '/'
  });
}

/**
 * Clears the session cookie from the client.
 * @param {import('express').Response} res
 */
function clearSessionCookie(res) {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/'
  });
}

/**
 * Creates a persistent session row in PostgreSQL and returns the raw cookie token.
 * @param {import('pg').Pool} pool
 * @param {number} userId
 * @returns {Promise<string>}
 */
async function createSession(pool, userId) {
  const token = generateSessionToken();
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await pool.query(
    'INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)',
    [tokenHash, userId, expiresAt]
  );

  return token;
}

/**
 * Removes a session row from PostgreSQL if a token was supplied.
 * @param {import('pg').Pool} pool
 * @param {string | null | undefined} rawToken
 */
async function deleteSession(pool, rawToken) {
  if (!rawToken) return;
  await pool.query('DELETE FROM sessions WHERE token_hash = $1', [hashToken(rawToken)]);
}

/**
 * Middleware that loads the authenticated user from the session cookie, if present.
 * Never queries PostgreSQL when no session cookie is sent.
 * @param {import('pg').Pool} pool
 */
function attachUser(pool) {
  return async (req, res, next) => {
    req.user = null;
    req.sessionToken = null;

    const cookies = parseCookies(req.headers.cookie);
    const rawToken = cookies[COOKIE_NAME];
    if (!rawToken) {
      return next();
    }

    try {
      const { rows } = await pool.query(
        `SELECT u.id, u.name, u.email, u.role, u.message, u.created_at
         FROM sessions s
         INNER JOIN users u ON u.id = s.user_id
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

/**
 * Protects HTML routes by redirecting unauthenticated visitors to /login.
 */
function requireAuth(req, res, next) {
  if (!req.user) {
    return res.redirect('/login');
  }
  return next();
}

/**
 * Protects JSON API routes by returning 401 when unauthenticated.
 */
function requireApiAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  return next();
}

/**
 * Protects admin-only JSON API routes.
 */
function requireAdminApi(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  return next();
}

module.exports = {
  COOKIE_NAME,
  SESSION_TTL_MS,
  hashPassword,
  verifyPassword,
  generateSessionToken,
  hashToken,
  parseCookies,
  setSessionCookie,
  clearSessionCookie,
  createSession,
  deleteSession,
  attachUser,
  requireAuth,
  requireApiAuth,
  requireAdminApi
};
