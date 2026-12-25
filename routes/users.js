const express = require('express');
const { pool } = require('../db/pool');
const { parseId, isValidEmail, normalizeEmail } = require('../utils/format');
const { clearSessionCookie, requireApiAuth, requireAdminApi } = require('../utils/auth');

const router = express.Router();
const COLS = 'id, name, email, role, message, created_at';

function readUserFields(body, allowRole, fallbackRole = 'visitor') {
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const email = normalizeEmail(body?.email);
  const role = allowRole && typeof body?.role === 'string' && body.role.trim()
    ? body.role.trim() : fallbackRole;
  const message = typeof body?.message === 'string' ? body.message.trim() : '';
  return name && isValidEmail(email) ? { name, email, role, message } : null;
}

function authorizeTarget(req, res) {
  const id = parseId(req.params.id);
  if (id === null) { res.status(400).json({ error: 'Invalid user ID' }); return null; }
  if (req.user.role !== 'admin' && req.user.id !== id) {
    res.status(403).json({ error: 'Forbidden' });
    return null;
  }
  return id;
}

/** GET /api/users - Lists all users (admin only). */
router.get('/', requireAdminApi, async (req, res, next) => {
  try {
    const { rows } = await pool.query(`SELECT ${COLS} FROM users ORDER BY created_at DESC`);
    res.json(rows);
  } catch (err) { next(err); }
});

/** GET /api/users/:id - Gets one user (admin or self). */
router.get('/:id', requireApiAuth, async (req, res, next) => {
  const id = authorizeTarget(req, res);
  if (id === null) return;
  try {
    const { rows } = await pool.query(`SELECT ${COLS} FROM users WHERE id = $1`, [id]);
    return rows.length ? res.json(rows[0]) : res.status(404).json({ error: 'User not found' });
  } catch (err) { return next(err); }
});

/** POST /api/users - Creates a user record (admin only). */
router.post('/', requireAdminApi, async (req, res, next) => {
  const d = readUserFields(req.body, true);
  if (!d) return res.status(400).json({ error: "'name' and valid 'email' are required" });
  try {
    const sql = `INSERT INTO users (name,email,role,message) VALUES ($1,$2,$3,$4) RETURNING ${COLS}`;
    const { rows } = await pool.query(sql, [d.name, d.email, d.role, d.message]);
    return res.status(201).json(rows[0]);
  } catch (err) {
    return err.code === '23505' ? res.status(409).json({ error: 'Email already exists' }) : next(err);
  }
});

/** PUT /api/users/:id - Updates a user (admin or self; role restricted to admin). */
router.put('/:id', requireApiAuth, async (req, res, next) => {
  const id = authorizeTarget(req, res);
  if (id === null) return;
  const d = readUserFields(req.body, req.user.role === 'admin', req.user.role);
  if (!d) return res.status(400).json({ error: "'name' and valid 'email' are required" });
  try {
    const sql = `UPDATE users SET name=$1,email=$2,role=$3,message=$4 WHERE id=$5 RETURNING ${COLS}`;
    const { rows } = await pool.query(sql, [d.name, d.email, d.role, d.message, id]);
    return rows.length ? res.json(rows[0]) : res.status(404).json({ error: 'User not found' });
  } catch (err) {
    return err.code === '23505' ? res.status(409).json({ error: 'Email already exists' }) : next(err);
  }
});

/** DELETE /api/users/:id - Deletes a user (admin or self). */
router.delete('/:id', requireApiAuth, async (req, res, next) => {
  const id = authorizeTarget(req, res);
  if (id === null) return;
  try {
    const { rows } = await pool.query(`DELETE FROM users WHERE id = $1 RETURNING ${COLS}`, [id]);
    if (!rows.length) return res.status(404).json({ error: 'User not found' });
    if (req.user.id === id) clearSessionCookie(res);
    return res.json({ message: 'User deleted', deleted: rows[0] });
  } catch (err) { return next(err); }
});

module.exports = router;
