const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');
const { hashPassword } = require('../utils/crypto');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

/**
 * Ensures the PostgreSQL users and sessions tables exist by running db/schema.sql.
 * Optionally seeds an admin account if ADMIN_EMAIL and ADMIN_PASSWORD are provided.
 */
async function initDb() {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');
  await pool.query(sql);
  await pool.query('DELETE FROM sessions WHERE expires_at <= NOW()');

  const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || '';
  const adminName = (process.env.ADMIN_NAME || 'Portfolio Admin').trim();

  if (adminEmail && adminPassword) {
    if (adminPassword.length < 8) {
      throw new Error('ADMIN_PASSWORD must be at least 8 characters long.');
    }
    const passwordHash = await hashPassword(adminPassword);
    await pool.query(
      `INSERT INTO users (name, email, password_hash, role, message)
       VALUES ($1, $2, $3, 'admin', '')
       ON CONFLICT (email) DO NOTHING`,
      [adminName, adminEmail, passwordHash]
    );
  }
}

module.exports = { pool, initDb };
