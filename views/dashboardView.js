const portfolio = require('../data/portfolio');
const { escapeHtml } = require('../utils/format');
const { renderPage } = require('./layout');

function renderUsersTable(rows) {
  const body = rows.length
    ? rows.map((u) => `<tr>
        <td>${escapeHtml(u.id)}</td>
        <td>${escapeHtml(u.name)}</td>
        <td>${escapeHtml(u.email)}</td>
        <td><span class="role-badge">${escapeHtml(u.role)}</span></td>
        <td>${escapeHtml(u.message || '')}</td>
        <td>${escapeHtml(new Date(u.created_at).toLocaleString())}</td>
      </tr>`).join('')
    : '<tr><td colspan="6" class="empty-cell">No users stored yet.</td></tr>';

  return `<div class="table-wrap"><table class="data-table">
    <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Role</th><th>Message</th><th>Created</th></tr></thead>
    <tbody>${body}</tbody></table></div>`;
}

function renderDashboard(user, usersRows) {
  const isAdmin = user.role === 'admin';
  const heading = isAdmin ? 'PostgreSQL Users & Contacts' : 'Your Account Record';
  const hint = isAdmin
    ? 'Showing all rows in the PostgreSQL <code>users</code> table.'
    : 'Showing your account row. Managing other users requires the <code>admin</code> role.';
  const thirdStat = isAdmin
    ? `<span class="stat-value">${escapeHtml(usersRows.length)}</span><span class="stat-label">Stored Users</span>`
    : `<span class="stat-value">${escapeHtml(user.role)}</span><span class="stat-label">Account Role</span>`;
  const projectList = portfolio.projects
    .map((p) => `<li><strong>${escapeHtml(p.name)}</strong> &mdash; <span class="meta">${escapeHtml(p.stack)}</span></li>`)
    .join('');

  return renderPage('Dashboard', '/dashboard', `
    <section class="section dashboard-header">
      <div>
        <h1>Portfolio Dashboard</h1>
        <p class="subtitle">Signed in as <strong>${escapeHtml(user.name)}</strong> (${escapeHtml(user.email)}) &middot; <span class="role-badge">${escapeHtml(user.role)}</span></p>
      </div>
      <form method="POST" action="/logout"><button class="btn secondary" type="submit">Logout</button></form>
    </section>
    <section class="section stats-grid">
      <div class="card stat-card"><span class="stat-value">${escapeHtml(portfolio.projects.length)}</span><span class="stat-label">Projects</span></div>
      <div class="card stat-card"><span class="stat-value">${escapeHtml(portfolio.skills.length)}</span><span class="stat-label">Skills</span></div>
      <div class="card stat-card">${thirdStat}</div>
    </section>
    <section class="section"><h2>${heading}</h2><p class="subtitle">${hint}</p>${renderUsersTable(usersRows)}</section>
    <section class="section grid">
      <article class="card"><h3>Projects Overview</h3><ul class="compact-list">${projectList}</ul></article>
      <article class="card"><h3>Quick Links</h3><ul class="compact-list">
        <li><a href="/">Portfolio Home</a></li><li><a href="/contact">Contact Form</a></li>
        <li><a href="/api/portfolio">Portfolio JSON</a></li><li><a href="/api/auth/me">Session JSON</a></li>
      </ul></article>
    </section>`, user);
}

module.exports = { renderDashboard };
