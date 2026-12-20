const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: false }));

const portfolio = {
  name: 'Govind Tripathi',
  role: 'Full Stack Developer',
  location: 'India',
  bio: "I'm Govind, a B.Tech Computer Science student and full-stack developer building fast, clean web applications and backend services.",
  skills: ['JavaScript', 'Node.js', 'Express.js', 'React', 'Next.js', 'Java', 'Spring Boot', 'WebGL'],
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

function renderPage(title, activePath, content) {
  const navItems = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'About' },
    { href: '/projects', label: 'Projects' },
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
      <p>&copy; ${new Date().getFullYear()} ${escapeHtml(portfolio.name)} &middot; Built strictly with Express.js</p>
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

app.post('/contact', (req, res) => {
  const name = (req.body.name || '').trim();
  const email = (req.body.email || '').trim();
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

  console.log('Contact message received:', { name, email, message });

  return res.send(
    renderPage(
      'Message Received',
      '/contact',
      `
      <section class="section">
        <h1>Thanks, ${escapeHtml(name)}!</h1>
        <p>Your message has been logged on the server (demo form, no email is sent).</p>
        <p><a href="/">&larr; Back to Home</a></p>
      </section>
      `
    )
  );
});

app.get('/api/portfolio', (req, res) => {
  res.json(portfolio);
});

app.use((req, res) => {
  res.status(404).send(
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

app.listen(PORT, () => {
  console.log(`Portfolio server running at http://localhost:${PORT}`);
});
