const crypto = require('crypto');
const { promisify } = require('util');

const scryptAsync = promisify(crypto.scrypt);
const KEY_LENGTH = 64;

/** Hashes a password with scrypt and a random 16-byte salt. */
async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = await scryptAsync(password, salt, KEY_LENGTH);
  return `scrypt$${salt}$${derived.toString('hex')}`;
}

/** Verifies a password in constant time using a fresh random salt when no hash exists. */
async function verifyPassword(password, storedHash) {
  if (typeof storedHash !== 'string' || !storedHash.startsWith('scrypt$')) {
    const salt = crypto.randomBytes(16).toString('hex');
    const derived = await scryptAsync(password, salt, KEY_LENGTH);
    crypto.timingSafeEqual(derived, crypto.randomBytes(KEY_LENGTH));
    return false;
  }
  const parts = storedHash.split('$');
  if (parts.length !== 3) return false;
  const expected = Buffer.from(parts[2], 'hex');
  if (expected.length !== KEY_LENGTH) return false;
  const derived = await scryptAsync(password, parts[1], KEY_LENGTH);
  return crypto.timingSafeEqual(expected, derived);
}

/** Returns the SHA-256 hex digest of a session token for DB storage. */
function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

module.exports = { hashPassword, verifyPassword, hashToken };
