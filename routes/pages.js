const express = require('express');
const { pool } = require('../db/pool');
const portfolio = require('../data/portfolio');
const { escapeHtml, normalizeEmail } = require('../utils/format');
const { renderPage } = require('../views/layout');
const { renderHome, renderAbout, renderProjects, renderContact } = require('../views/siteViews');

const router = express.Router();

router.get('/', (req, res) => res.send(renderHome(req.user)));
router.get('/about', (req, res) => res.send(renderAbout(req.user)));
router.get('/projects', (req, res) => res.send(renderProjects(req.user)));
router.get('/contact', (req, res) => res.send(renderContact(req.user)));
router.get('/api/portfolio', (req, res) => res.json(portfolio));

/** Saves contact form submissions without overwriting registered user accounts. */
router.post('/contact', async (req, res, next) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = normalizeEmail(req.body?.email);
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

  if (!name || !email || !message) {
    return res.status(400).send(
      renderPage(
        'Contact Error',
        '/contact',
        '<section class="section"><h1>Missing Fields</h1><p>Please fill in all fields.</p><p><a href="/contact">&larr; Back</a></p></section>',
        req.user
      )
    );
  }

  try {
    await pool.query(
      `INSERT INTO users (name, email, role, message)
       VALUES ($1, $2, 'visitor', $3)
       ON CONFLICT (email)
       DO UPDATE SET name = EXCLUDED.name, message = EXCLUDED.message
       WHERE users.role = 'visitor' AND users.password_hash IS NULL`,
      [name, email, message]
    );
    const dashLink = req.user ? '<a href="/dashboard">Open dashboard &rarr;</a> &middot; ' : '';
    return res.send(
      renderPage(
        'Message Received',
        '/contact',
        `<section class="section"><h1>Thanks, ${escapeHtml(name)}!</h1><p>Your message has been recorded.</p><p>${dashLink}<a href="/">&larr; Back to Home</a></p></section>`,
        req.user
      )
    );
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
