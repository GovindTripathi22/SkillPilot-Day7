require('dotenv').config();
const express = require('express');
const path = require('path');
const { pool, initDb } = require('./db/pool');
const {
  hashPassword,
  verifyPassword,
  setSessionCookie,
  clearSessionCookie,
  createSession,
  deleteSession,
  attachUser,
  requireAuth,
  requireApiAuth,
  requireAdminApi
} = require('./utils/auth');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(attachUser(pool));

const portfolio = {
  name: 'Govind Tripathi',
  role: 'Full Stack Developer',
  location: 'India',
  bio: "I'm Govind, a B.Tech Computer Science student and full-stack developer building fast, clean web applications and backend services.",
  skills: ['JavaScript', 'Node.js', 'Express.js', 'PostgreSQL', 'React', 'Next.js', 'Java', 'Spring Boot'],
  experience: {
    role: 'Full Stack Developer',
    company: 'Independent Contractor (Freelance)',
    duration: 'Oct 2025 - Present',
    summary:
      'Shipping full-stack web apps with React, Next.js, Node.js, and Spring Boot, designing REST APIs, real-time WebSocket features, and Docker deployments.'
  },
  projects: [
    {
      name: 'PrismHand',
      stack: 'WebGL / MediaPipe',
      description: 'Fingertip prismatic WebGL shader sculpting.'
    },
    {
      name: 'Voyage',
      stack: 'Full Stack Planner',
      description: 'AI-assisted travel planner with dynamic itineraries.'
    },
    {
      name: 'Obsidian',
      stack: 'Canvas Workspace',
      description: 'Offline-first local Markdown workspace with note graph.'
    },
    {
      name: 'OCMS',
      stack: 'Java REST API',
      description: 'Spring Boot college management system with JWT authentication.'
    }
  ],
  links: {
    email: 'govindtripathi62@gmail.com',
    github: 'https://github.com/GovindTripathi22',
    linkedin: 'https://linkedin.com/in/govind-t-35360a290'
  }
};

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (ch) => {
    const entities = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    };
    return entities[ch];
  });
}

function parseId(rawId) {
  if (!/^\d+$/.test(rawId)) return null;
  const id = Number(rawId);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function normalizeEmail(raw) {
  return typeof raw === 'string' ? raw.trim().toLowerCase() : '';
}

function renderPage(title, activePath, content, user = null) {
  const baseNav = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'About' },
    { href: '/projects', label: 'Projects' },
    { href: '/contact', label: 'Contact' }
  ];

  const authNav = user
    ? [
        { href: '/dashboard', label: 'Dashboard' }
      ]
    : [
        { href: '/login', label: 'Login' },
        { href: '/register', label: 'Register' }
      ];

  const navLinks = [...baseNav, ...authNav]
    .map(
      (item) =>
        `<a href="${item.href}"${item.href === activePath ? ' class="active"' : ''}>${item.label}</a>`
    )
    .join('');

  const logoutControl = user
    ? `<form class="nav-logout-form" method="POST" action="/logout"><button class="nav-logout-btn" type="submit">Logout</button></form>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)} | ${escapeHtml(portfolio.name)}</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <header class="site-header">
    <div class="container nav-row">
      <a class="brand" href="/">${escapeHtml(portfolio.name)}</a>
      <nav aria-label="Primary">${navLinks}${logoutControl}</nav>
    </div>
  </header>

  <main class="container">
    ${content}
  </main>

  <footer class="site-footer">
    <div class="container">
      <p>&copy; ${new Date().getFullYear()} ${escapeHtml(portfolio.name)} &middot; Express.js &amp; PostgreSQL</p>
    </div>
  </footer>
</body>
</html>`;
}

function renderUsersTable(rows) {
  const rowsHtml = rows.length
    ? rows
        .map(
          (u) => `
          <tr>
            <td>${escapeHtml(u.id)}</td>
            <td>${escapeHtml(u.name)}</td>
            <td>${escapeHtml(u.email)}</td>
            <td><span class="role-badge">${escapeHtml(u.role)}</span></td>
            <td>${escapeHtml(u.message || '')}</td>
            <td>${escapeHtml(new Date(u.created_at).toLocaleString())}</td>
          </tr>`
        )
        .join('')
    : '<tr><td colspan="6" class="empty-cell">No users stored yet.</td></tr>';

  return `
    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Message</th>
            <th>Created</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>`;
}

function renderLoginForm({ error = '', notice = '', email = '' } = {}, user = null) {
  const errorBanner = error ? `<p class="alert alert-error" role="alert">${escapeHtml(error)}</p>` : '';
  const noticeBanner = notice ? `<p class="alert alert-success" role="status">${escapeHtml(notice)}</p>` : '';

  return renderPage(
    'Login',
    '/login',
    `
    <section class="section auth-section">
      <h1>Login</h1>
      <p class="subtitle">Sign in to access your portfolio dashboard.</p>
      ${errorBanner}
      ${noticeBanner}
      <form class="contact-form" method="POST" action="/login">
        <label for="email">Email</label>
        <input id="email" name="email" type="email" value="${escapeHtml(email)}" autocomplete="email" required>

        <label for="password">Password</label>
        <input id="password" name="password" type="password" autocomplete="current-password" required>

        <button class="btn" type="submit">Sign In</button>
      </form>
      <p class="more-link">Don't have an account? <a href="/register">Register here</a>.</p>
    </section>
    `,
    user
  );
}

function renderRegisterForm({ error = '', name = '', email = '' } = {}, user = null) {
  const errorBanner = error ? `<p class="alert alert-error" role="alert">${escapeHtml(error)}</p>` : '';

  return renderPage(
    'Register',
    '/register',
    `
    <section class="section auth-section">
      <h1>Create Account</h1>
      <p class="subtitle">Register to view your portfolio dashboard.</p>
      ${errorBanner}
      <form class="contact-form" method="POST" action="/register">
        <label for="name">Name</label>
        <input id="name" name="name" type="text" value="${escapeHtml(name)}" autocomplete="name" required>

        <label for="email">Email</label>
        <input id="email" name="email" type="email" value="${escapeHtml(email)}" autocomplete="email" required>

        <label for="password">Password</label>
        <input id="password" name="password" type="password" minlength="8" autocomplete="new-password" required>

        <button class="btn" type="submit">Create Account</button>
      </form>
      <p class="more-link">Already registered? <a href="/login">Sign in</a>.</p>
    </section>
    `,
    user
  );
}

app.get('/', (req, res) => {
  const projectPreview = portfolio.projects
    .slice(0, 2)
    .map(
      (p) => `
      <article class="card">
        <h3>${escapeHtml(p.name)}</h3>
        <p class="meta">${escapeHtml(p.stack)}</p>
        <p>${escapeHtml(p.description)}</p>
      </article>`
    )
    .join('');

  const skillTags = portfolio.skills
    .map((skill) => `<span class="tag">${escapeHtml(skill)}</span>`)
    .join('');

  const secondaryAction = req.user
    ? '<a class="btn secondary" href="/dashboard">Dashboard</a>'
    : '<a class="btn secondary" href="/login">Login</a>';

  res.send(
    renderPage(
      'Home',
      '/',
      `
      <section class="hero">
        <h1>Hi, I'm ${escapeHtml(portfolio.name)}</h1>
        <p class="subtitle">${escapeHtml(portfolio.role)} &middot; ${escapeHtml(portfolio.location)}</p>
        <p>${escapeHtml(portfolio.bio)}</p>
        <div class="actions">
          <a class="btn" href="/projects">View Projects</a>
          <a class="btn secondary" href="/contact">Contact Me</a>
          ${secondaryAction}
        </div>
      </section>

      <section class="section">
        <h2>Skills</h2>
        <div class="tags">${skillTags}</div>
      </section>

      <section class="section">
        <h2>Featured Projects</h2>
        <div class="grid">${projectPreview}</div>
        <p class="more-link"><a href="/projects">See all projects &rarr;</a></p>
      </section>
      `,
      req.user
    )
  );
});

app.get('/about', (req, res) => {
  const skillTags = portfolio.skills
    .map((skill) => `<span class="tag">${escapeHtml(skill)}</span>`)
    .join('');

  res.send(
    renderPage(
      'About',
      '/about',
      `
      <section class="section">
        <h1>About Me</h1>
        <p>${escapeHtml(portfolio.bio)}</p>
      </section>

      <section class="section">
        <h2>Experience</h2>
        <article class="card">
          <h3>${escapeHtml(portfolio.experience.role)} &mdash; ${escapeHtml(portfolio.experience.company)}</h3>
          <p class="meta">${escapeHtml(portfolio.experience.duration)}</p>
          <p>${escapeHtml(portfolio.experience.summary)}</p>
        </article>
      </section>

      <section class="section">
        <h2>Skills</h2>
        <div class="tags">${skillTags}</div>
      </section>
      `,
      req.user
    )
  );
});

app.get('/projects', (req, res) => {
  const projectCards = portfolio.projects
    .map(
      (p) => `
      <article class="card">
        <h3>${escapeHtml(p.name)}</h3>
        <p class="meta">${escapeHtml(p.stack)}</p>
        <p>${escapeHtml(p.description)}</p>
      </article>`
    )
    .join('');

  res.send(
    renderPage(
      'Projects',
      '/projects',
      `
      <section class="section">
        <h1>Projects</h1>
        <div class="grid">${projectCards}</div>
      </section>
      `,
      req.user
    )
  );
});

app.get('/contact', (req, res) => {
  res.send(
    renderPage(
      'Contact',
      '/contact',
      `
      <section class="section">
        <h1>Contact</h1>
        <ul class="contact-links">
          <li>Email: <a href="mailto:${escapeHtml(portfolio.links.email)}">${escapeHtml(portfolio.links.email)}</a></li>
          <li>GitHub: <a href="${escapeHtml(portfolio.links.github)}" target="_blank" rel="noopener noreferrer">${escapeHtml(portfolio.links.github)}</a></li>
          <li>LinkedIn: <a href="${escapeHtml(portfolio.links.linkedin)}" target="_blank" rel="noopener noreferrer">${escapeHtml(portfolio.links.linkedin)}</a></li>
        </ul>
      </section>

      <section class="section">
        <h2>Send a Message</h2>
        <form class="contact-form" method="POST" action="/contact">
          <label for="name">Name</label>
          <input id="name" name="name" type="text" required>

          <label for="email">Email</label>
          <input id="email" name="email" type="email" required>

          <label for="message">Message</label>
          <textarea id="message" name="message" rows="4" required></textarea>

          <button class="btn" type="submit">Send Message</button>
        </form>
      </section>
      `,
      req.user
    )
  );
});

app.post('/contact', async (req, res, next) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = normalizeEmail(req.body?.email);
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

  if (!name || !email || !message) {
    return res.status(400).send(
      renderPage(
        'Contact Error',
        '/contact',
        `
        <section class="section">
          <h1>Missing Fields</h1>
          <p>Please fill in your name, email, and message.</p>
          <p><a href="/contact">&larr; Back to contact form</a></p>
        </section>
        `,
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

    const nextLink = req.user
      ? '<a href="/dashboard">Open dashboard &rarr;</a> &middot; '
      : '';

    return res.send(
      renderPage(
        'Message Received',
        '/contact',
        `
        <section class="section">
          <h1>Thanks, ${escapeHtml(name)}!</h1>
          <p>Your message has been recorded.</p>
          <p>${nextLink}<a href="/">&larr; Back to Home</a></p>
        </section>
        `,
        req.user
      )
    );
  } catch (err) {
    return next(err);
  }
});

// HTML Auth Routes (Login / Register / Logout)
app.get('/login', (req, res) => {
  if (req.user) {
    return res.redirect('/dashboard');
  }

  const notice = req.query.loggedOut === '1' ? 'You have been logged out.' : '';
  return res.send(renderLoginForm({ notice }, req.user));
});

app.post('/login', async (req, res, next) => {
  const email = normalizeEmail(req.body?.email);
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!email || !password) {
    return res
      .status(400)
      .send(renderLoginForm({ error: 'Please enter both email and password.', email }, req.user));
  }

  try {
    const { rows } = await pool.query(
      'SELECT id, name, email, password_hash, role, message, created_at FROM users WHERE email = $1',
      [email]
    );
    const candidate = rows[0] || null;
    const valid = await verifyPassword(password, candidate?.password_hash);

    if (!candidate || !valid) {
      return res
        .status(401)
        .send(renderLoginForm({ error: 'Invalid email or password.', email }, req.user));
    }

    const token = await createSession(pool, candidate.id);
    setSessionCookie(res, token);
    return res.redirect('/dashboard');
  } catch (err) {
    return next(err);
  }
});

app.get('/register', (req, res) => {
  if (req.user) {
    return res.redirect('/dashboard');
  }
  return res.send(renderRegisterForm({}, req.user));
});

app.post('/register', async (req, res, next) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = normalizeEmail(req.body?.email);
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!name || !isValidEmail(email)) {
    return res
      .status(400)
      .send(renderRegisterForm({ error: 'Please provide a valid name and email.', name, email }, req.user));
  }

  if (password.length < 8 || password.length > 128) {
    return res
      .status(400)
      .send(renderRegisterForm({ error: 'Password must be between 8 and 128 characters.', name, email }, req.user));
  }

  try {
    const passwordHash = await hashPassword(password);
    const { rows } = await pool.query(
      `INSERT INTO users (name, email, password_hash, role, message)
       VALUES ($1, $2, $3, 'user', '')
       RETURNING id`,
      [name, email, passwordHash]
    );

    const token = await createSession(pool, rows[0].id);
    setSessionCookie(res, token);
    return res.redirect('/dashboard');
  } catch (err) {
    if (err.code === '23505') {
      return res
        .status(409)
        .send(renderRegisterForm({ error: 'An account with that email already exists.', name, email }, req.user));
    }
    return next(err);
  }
});

app.post('/logout', async (req, res, next) => {
  try {
    await deleteSession(pool, req.sessionToken);
    clearSessionCookie(res);
    return res.redirect('/login?loggedOut=1');
  } catch (err) {
    return next(err);
  }
});

// Protected Portfolio Dashboard
app.get('/dashboard', requireAuth, async (req, res, next) => {
  try {
    const isAdmin = req.user.role === 'admin';
    let usersRows = [req.user];

    if (isAdmin) {
      const { rows } = await pool.query(
        'SELECT id, name, email, role, message, created_at FROM users ORDER BY created_at DESC'
      );
      usersRows = rows;
    }

    const userSectionTitle = isAdmin
      ? 'PostgreSQL Users & Contacts'
      : 'Your Account Record';
    const userSectionHint = isAdmin
      ? 'Showing all rows in the PostgreSQL <code>users</code> table.'
      : 'Showing your account row. Managing other users requires the <code>admin</code> role.';

    const thirdStatCard = isAdmin
      ? `<div class="card stat-card"><span class="stat-value">${escapeHtml(usersRows.length)}</span><span class="stat-label">Stored Users</span></div>`
      : `<div class="card stat-card"><span class="stat-value">${escapeHtml(req.user.role)}</span><span class="stat-label">Account Role</span></div>`;

    const projectItems = portfolio.projects
      .map(
        (p) =>
          `<li><strong>${escapeHtml(p.name)}</strong> &mdash; <span class="meta">${escapeHtml(p.stack)}</span></li>`
      )
      .join('');

    return res.send(
      renderPage(
        'Dashboard',
        '/dashboard',
        `
        <section class="section dashboard-header">
          <div>
            <h1>Portfolio Dashboard</h1>
            <p class="subtitle">Signed in as <strong>${escapeHtml(req.user.name)}</strong> (${escapeHtml(req.user.email)}) &middot; Role: <span class="role-badge">${escapeHtml(req.user.role)}</span></p>
          </div>
          <form method="POST" action="/logout">
            <button class="btn secondary" type="submit">Logout</button>
          </form>
        </section>

        <section class="section stats-grid">
          <div class="card stat-card">
            <span class="stat-value">${escapeHtml(portfolio.projects.length)}</span>
            <span class="stat-label">Projects</span>
          </div>
          <div class="card stat-card">
            <span class="stat-value">${escapeHtml(portfolio.skills.length)}</span>
            <span class="stat-label">Skills</span>
          </div>
          ${thirdStatCard}
        </section>

        <section class="section">
          <h2>${userSectionTitle}</h2>
          <p class="subtitle">${userSectionHint}</p>
          ${renderUsersTable(usersRows)}
        </section>

        <section class="section grid">
          <article class="card">
            <h3>Projects Overview</h3>
            <ul class="compact-list">${projectItems}</ul>
            <p class="more-link"><a href="/projects">View projects page &rarr;</a></p>
          </article>
          <article class="card">
            <h3>Quick Links</h3>
            <ul class="compact-list">
              <li><a href="/">Portfolio Home</a></li>
              <li><a href="/contact">Contact Form</a></li>
              <li><a href="/api/portfolio">Portfolio JSON API</a></li>
              <li><a href="/api/auth/me">Session JSON (<code>/api/auth/me</code>)</a></li>
            </ul>
          </article>
        </section>
        `,
        req.user
      )
    );
  } catch (err) {
    return next(err);
  }
});

// Keep /users working by routing through the protected dashboard
app.get('/users', (req, res) => {
  res.redirect('/dashboard');
});

// Public Portfolio JSON API
app.get('/api/portfolio', (req, res) => {
  res.json(portfolio);
});

// JSON Auth API Routes
app.post('/api/auth/register', async (req, res, next) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = normalizeEmail(req.body?.email);
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!name || !isValidEmail(email)) {
    return res.status(400).json({ error: 'Valid name and email are required' });
  }

  if (password.length < 8 || password.length > 128) {
    return res.status(400).json({ error: 'Password must be between 8 and 128 characters' });
  }

  try {
    const passwordHash = await hashPassword(password);
    const { rows } = await pool.query(
      `INSERT INTO users (name, email, password_hash, role, message)
       VALUES ($1, $2, $3, 'user', '')
       RETURNING id, name, email, role, message, created_at`,
      [name, email, passwordHash]
    );

    const token = await createSession(pool, rows[0].id);
    setSessionCookie(res, token);
    return res.status(201).json({ user: rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'A user with that email already exists' });
    }
    return next(err);
  }
});

app.post('/api/auth/login', async (req, res, next) => {
  const email = normalizeEmail(req.body?.email);
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!email || !password) {
    return res.status(400).json({ error: "'email' and 'password' are required" });
  }

  try {
    const { rows } = await pool.query(
      'SELECT id, name, email, password_hash, role, message, created_at FROM users WHERE email = $1',
      [email]
    );
    const candidate = rows[0] || null;
    const valid = await verifyPassword(password, candidate?.password_hash);

    if (!candidate || !valid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = await createSession(pool, candidate.id);
    setSessionCookie(res, token);
    const { password_hash: _ignored, ...safeUser } = candidate;
    return res.json({ user: safeUser });
  } catch (err) {
    return next(err);
  }
});

app.post('/api/auth/logout', async (req, res, next) => {
  try {
    await deleteSession(pool, req.sessionToken);
    clearSessionCookie(res);
    return res.json({ message: 'Logged out' });
  } catch (err) {
    return next(err);
  }
});

app.get('/api/auth/me', requireApiAuth, (req, res) => {
  res.json({ user: req.user });
});

// Protected PostgreSQL Users CRUD API
app.get('/api/users', requireAdminApi, async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, name, email, role, message, created_at FROM users ORDER BY created_at DESC'
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

app.get('/api/users/:id', requireApiAuth, async (req, res, next) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: 'Invalid user ID' });
  }

  if (req.user.role !== 'admin' && req.user.id !== id) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  try {
    const { rows } = await pool.query(
      'SELECT id, name, email, role, message, created_at FROM users WHERE id = $1',
      [id]
    );
    if (!rows.length) {
      return res.status(404).json({ error: 'User not found' });
    }
    return res.json(rows[0]);
  } catch (err) {
    return next(err);
  }
});

app.post('/api/users', requireAdminApi, async (req, res, next) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = normalizeEmail(req.body?.email);
  const role =
    typeof req.body?.role === 'string' && req.body.role.trim() ? req.body.role.trim() : 'visitor';
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

  if (!name || !isValidEmail(email)) {
    return res.status(400).json({ error: "'name' and a valid 'email' are required" });
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO users (name, email, role, message)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role, message, created_at`,
      [name, email, role, message]
    );
    return res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'A user with that email already exists' });
    }
    return next(err);
  }
});

app.put('/api/users/:id', requireApiAuth, async (req, res, next) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: 'Invalid user ID' });
  }

  const isAdmin = req.user.role === 'admin';
  if (!isAdmin && req.user.id !== id) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = normalizeEmail(req.body?.email);
  const role = isAdmin
    ? typeof req.body?.role === 'string' && req.body.role.trim()
      ? req.body.role.trim()
      : 'visitor'
    : req.user.role;
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

  if (!name || !isValidEmail(email)) {
    return res.status(400).json({ error: "'name' and a valid 'email' are required" });
  }

  try {
    const { rows } = await pool.query(
      `UPDATE users
       SET name = $1, email = $2, role = $3, message = $4
       WHERE id = $5
       RETURNING id, name, email, role, message, created_at`,
      [name, email, role, message, id]
    );
    if (!rows.length) {
      return res.status(404).json({ error: 'User not found' });
    }
    return res.json(rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'A user with that email already exists' });
    }
    return next(err);
  }
});

app.delete('/api/users/:id', requireApiAuth, async (req, res, next) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: 'Invalid user ID' });
  }

  if (req.user.role !== 'admin' && req.user.id !== id) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  try {
    const { rows } = await pool.query(
      'DELETE FROM users WHERE id = $1 RETURNING id, name, email, role, message, created_at',
      [id]
    );
    if (!rows.length) {
      return res.status(404).json({ error: 'User not found' });
    }
    if (req.user.id === id) {
      clearSessionCookie(res);
    }
    return res.json({ message: 'User deleted', deleted: rows[0] });
  } catch (err) {
    return next(err);
  }
});

app.use((req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'Route not found' });
  }

  return res.status(404).send(
    renderPage(
      'Not Found',
      '',
      `
      <section class="section">
        <h1>404 - Page Not Found</h1>
        <p>The requested path <code>${escapeHtml(req.path)}</code> does not exist.</p>
        <p><a href="/">&larr; Back to Home</a></p>
      </section>
      `,
      req.user
    )
  );
});

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON body' });
  }

  console.error(err);
  if (req.path.startsWith('/api/')) {
    return res.status(500).json({ error: 'Internal server error' });
  }

  return res.status(500).send(
    renderPage(
      'Server Error',
      '',
      `
      <section class="section">
        <h1>500 - Internal Server Error</h1>
        <p>Something went wrong. Check that PostgreSQL is running and <code>DATABASE_URL</code> is configured.</p>
        <p><a href="/">&larr; Back to Home</a></p>
      </section>
      `,
      req.user
    )
  );
});

async function startServer() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is not set. Copy .env.example to .env and configure PostgreSQL.');
  }
  await initDb();
  console.log('Connected to PostgreSQL and ensured users & sessions tables exist');
  return app.listen(PORT, () => {
    console.log(`Portfolio server running at http://localhost:${PORT}`);
  });
}

if (require.main === module) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  });
}

module.exports = { app, startServer };
