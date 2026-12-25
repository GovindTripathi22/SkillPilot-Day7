const portfolio = require('../data/portfolio');
const { escapeHtml } = require('../utils/format');
const { renderPage } = require('./layout');

function renderProjectCards(items) {
  return items
    .map((p) => `<article class="card"><h3>${escapeHtml(p.name)}</h3><p class="meta">${escapeHtml(p.stack)}</p><p>${escapeHtml(p.description)}</p></article>`)
    .join('');
}

function renderSkillTags() {
  return portfolio.skills.map((s) => `<span class="tag">${escapeHtml(s)}</span>`).join('');
}

function renderHome(user) {
  const secondary = user
    ? '<a class="btn secondary" href="/dashboard">Dashboard</a>'
    : '<a class="btn secondary" href="/login">Login</a>';

  return renderPage('Home', '/', `
    <section class="hero">
      <h1>Hi, I'm ${escapeHtml(portfolio.name)}</h1>
      <p class="subtitle">${escapeHtml(portfolio.role)} &middot; ${escapeHtml(portfolio.location)}</p>
      <p>${escapeHtml(portfolio.bio)}</p>
      <div class="actions">
        <a class="btn" href="/projects">View Projects</a>
        <a class="btn secondary" href="/contact">Contact Me</a>
        ${secondary}
      </div>
    </section>
    <section class="section"><h2>Skills</h2><div class="tags">${renderSkillTags()}</div></section>
    <section class="section">
      <h2>Featured Projects</h2>
      <div class="grid">${renderProjectCards(portfolio.projects.slice(0, 2))}</div>
      <p class="more-link"><a href="/projects">See all projects &rarr;</a></p>
    </section>`, user);
}

function renderAbout(user) {
  const exp = portfolio.experience;
  return renderPage('About', '/about', `
    <section class="section"><h1>About Me</h1><p>${escapeHtml(portfolio.bio)}</p></section>
    <section class="section">
      <h2>Experience</h2>
      <article class="card">
        <h3>${escapeHtml(exp.role)} &mdash; ${escapeHtml(exp.company)}</h3>
        <p class="meta">${escapeHtml(exp.duration)}</p>
        <p>${escapeHtml(exp.summary)}</p>
      </article>
    </section>
    <section class="section"><h2>Skills</h2><div class="tags">${renderSkillTags()}</div></section>`, user);
}

function renderProjects(user) {
  return renderPage('Projects', '/projects', `
    <section class="section"><h1>Projects</h1><div class="grid">${renderProjectCards(portfolio.projects)}</div></section>`, user);
}

function renderContact(user) {
  const l = portfolio.links;
  return renderPage('Contact', '/contact', `
    <section class="section">
      <h1>Contact</h1>
      <ul class="contact-links">
        <li>Email: <a href="mailto:${escapeHtml(l.email)}">${escapeHtml(l.email)}</a></li>
        <li>GitHub: <a href="${escapeHtml(l.github)}" target="_blank" rel="noopener noreferrer">${escapeHtml(l.github)}</a></li>
        <li>LinkedIn: <a href="${escapeHtml(l.linkedin)}" target="_blank" rel="noopener noreferrer">${escapeHtml(l.linkedin)}</a></li>
      </ul>
    </section>
    <section class="section">
      <h2>Send a Message</h2>
      <form class="contact-form" method="POST" action="/contact">
        <label for="name">Name</label><input id="name" name="name" type="text" required>
        <label for="email">Email</label><input id="email" name="email" type="email" required>
        <label for="message">Message</label><textarea id="message" name="message" rows="4" required></textarea>
        <button class="btn" type="submit">Send Message</button>
      </form>
    </section>`, user);
}

module.exports = { renderHome, renderAbout, renderProjects, renderContact };
