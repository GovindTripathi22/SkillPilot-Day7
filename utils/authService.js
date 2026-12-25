const { hashPassword, verifyPassword } = require('./crypto');
const { isValidEmail, normalizeEmail } = require('./format');

/** Validates and registers a standard user account in PostgreSQL. */
async function registerUser(pool, body) {
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const email = normalizeEmail(body?.email);
  const password = typeof body?.password === 'string' ? body.password : '';
  if (!name || !isValidEmail(email)) {
    return { status: 400, error: 'Please provide a valid name and email.', name, email };
  }
  if (password.length < 8 || password.length > 128) {
    return { status: 400, error: 'Password must be 8-128 characters.', name, email };
  }
  try {
    const hash = await hashPassword(password);
    const { rows } = await pool.query(
      `INSERT INTO users (name, email, password_hash, role, message)
       VALUES ($1, $2, $3, 'user', '')
       RETURNING id, name, email, role, message, created_at`,
      [name, email, hash]
    );
    return { status: 201, user: rows[0] };
  } catch (err) {
    if (err.code === '23505') {
      return { status: 409, error: 'Email already registered.', name, email };
    }
    throw err;
  }
}

/** Validates credentials against PostgreSQL and returns safe user fields. */
async function authenticateUser(pool, body) {
  const email = normalizeEmail(body?.email);
  const password = typeof body?.password === 'string' ? body.password : '';
  if (!email || !password) {
    return { status: 400, error: 'Email and password are required.', email };
  }
  const { rows } = await pool.query(
    'SELECT id, name, email, password_hash, role, message, created_at FROM users WHERE email = $1',
    [email]
  );
  const candidate = rows[0] || null;
  if (!candidate || !(await verifyPassword(password, candidate.password_hash))) {
    return { status: 401, error: 'Invalid email or password.', email };
  }
  const { password_hash: _ignored, ...safeUser } = candidate;
  return { status: 200, user: safeUser };
}

module.exports = { registerUser, authenticateUser };
