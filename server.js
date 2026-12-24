require('dotenv').config();
const express = require('express');
const path = require('path');
const { pool, initDb } = require('./db/pool');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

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

function renderPage(title, activePath, content) {
  const navItems = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'About' },
    { href: '/projects', label: 'Projects' },
    { href: '/users', label: 'Users' },
    { href: '/contact', label: 'Contact' }
  ];

  const navLinks = navItems
    .map(
      (item) =>
        `<a href="${item.href}"${item.href === activePath ? ' class="active"' : ''}>${item.label}</a>`
    )
    .join('');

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
      <nav aria-label="Primary">${navLinks}</nav>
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
      `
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
      `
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
      `
    )
  );
});

app.get('/users', async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, name, email, role, message, created_at FROM users ORDER BY created_at DESC'
    );

    const rowsHtml = rows.length
      ? rows
          .map(
            (u) => `
            <tr>
              <td>${escapeHtml(u.id)}</td>
              <td>${escapeHtml(u.name)}</td>
              <td>${escapeHtml(u.email)}</td>
              <td>${escapeHtml(u.role)}</td>
              <td>${escapeHtml(u.message || '')}</td>
              <td>${escapeHtml(new Date(u.created_at).toLocaleString())}</td>
            </tr>`
          )
          .join('')
      : '<tr><td colspan="6" class="empty-cell">No users stored yet. Submit the contact form or POST to <code>/api/users</code>.</td></tr>';

    res.send(
      renderPage(
        'Users',
        '/users',
        `
        <section class="section">
          <h1>Registered Users &amp; Contacts</h1>
          <p class="subtitle">Stored in PostgreSQL (<code>users</code> table).</p>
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
          </div>
        </section>
        `
      )
    );
  } catch (err) {
    next(err);
  }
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
      `
    )
  );
});

app.post('/contact', async (req, res, next) => {
  const name = (req.body.name || '').trim();
  const email = (req.body.email || '').trim().toLowerCase();
  const message = (req.body.message || '').trim();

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
        `
      )
    );
  }

  try {
    await pool.query(
      `INSERT INTO users (name, email, role, message)
       VALUES ($1, $2, 'visitor', $3)
       ON CONFLICT (email)
       DO UPDATE SET name = EXCLUDED.name, message = EXCLUDED.message`,
      [name, email, message]
    );

    return res.send(
      renderPage(
        'Message Received',
        '/contact',
        `
        <section class="section">
          <h1>Thanks, ${escapeHtml(name)}!</h1>
          <p>Your details and message have been saved to the PostgreSQL <code>users</code> table.</p>
          <p><a href="/users">View users &rarr;</a> &middot; <a href="/">&larr; Back to Home</a></p>
        </section>
        `
      )
    );
  } catch (err) {
    return next(err);
  }
});

app.get('/api/portfolio', (req, res) => {
  res.json(portfolio);
});

// PostgreSQL users CRUD API
app.get('/api/users', async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, name, email, role, message, created_at FROM users ORDER BY created_at DESC'
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

app.get('/api/users/:id', async (req, res, next) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: 'Invalid user ID' });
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

app.post('/api/users', async (req, res, next) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const role = typeof req.body?.role === 'string' && req.body.role.trim() ? req.body.role.trim() : 'visitor';
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

  if (!name || !email) {
    return res.status(400).json({ error: "'name' and 'email' are required" });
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

app.put('/api/users/:id', async (req, res, next) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: 'Invalid user ID' });
  }

  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const role = typeof req.body?.role === 'string' && req.body.role.trim() ? req.body.role.trim() : 'visitor';
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

  if (!name || !email) {
    return res.status(400).json({ error: "'name' and 'email' are required" });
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

app.delete('/api/users/:id', async (req, res, next) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: 'Invalid user ID' });
  }

  try {
    const { rows } = await pool.query(
      'DELETE FROM users WHERE id = $1 RETURNING id, name, email, role, message, created_at',
      [id]
    );
    if (!rows.length) {
      return res.status(404).json({ error: 'User not found' });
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
      `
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
      `
    )
  );
});

async function startServer() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is not set. Copy .env.example to .env and configure PostgreSQL.');
  }
  await initDb();
  console.log('Connected to PostgreSQL and ensured users table exists');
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
