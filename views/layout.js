const portfolio = require('../data/portfolio');
const { escapeHtml } = require('../utils/format');

/** Wraps page content in the shared site layout and auth-aware navigation bar. */
function renderPage(title, activePath, content, user = null) {
  const navItems = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'About' },
    { href: '/projects', label: 'Projects' },
    { href: '/contact', label: 'Contact' },
    ...(user
      ? [{ href: '/dashboard', label: 'Dashboard' }]
      : [{ href: '/login', label: 'Login' }, { href: '/register', label: 'Register' }])
  ];

  const navLinks = navItems
    .map((item) => `<a href="${item.href}"${item.href === activePath ? ' class="active"' : ''}>${item.label}</a>`)
    .join('');

  const logoutBtn = user
    ? '<form class="nav-logout-form" method="POST" action="/logout"><button class="nav-logout-btn" type="submit">Logout</button></form>'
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
      <nav aria-label="Primary">${navLinks}${logoutBtn}</nav>
    </div>
  </header>
  <main class="container">${content}</main>
  <footer class="site-footer">
    <div class="container">
      <p>&copy; ${new Date().getFullYear()} ${escapeHtml(portfolio.name)} &middot; Express.js &amp; PostgreSQL</p>
    </div>
  </footer>
</body>
</html>`;
}

module.exports = { renderPage };
