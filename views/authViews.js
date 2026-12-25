const { escapeHtml } = require('../utils/format');
const { renderPage } = require('./layout');

function renderLoginForm({ error = '', notice = '', email = '' } = {}, user = null) {
  const errHtml = error ? `<p class="alert alert-error" role="alert">${escapeHtml(error)}</p>` : '';
  const okHtml = notice ? `<p class="alert alert-success" role="status">${escapeHtml(notice)}</p>` : '';
  return renderPage('Login', '/login', `
    <section class="section auth-section">
      <h1>Login</h1>
      <p class="subtitle">Sign in to access your portfolio dashboard.</p>
      ${errHtml}${okHtml}
      <form class="contact-form" method="POST" action="/login">
        <label for="email">Email</label>
        <input id="email" name="email" type="email" value="${escapeHtml(email)}" autocomplete="email" required>
        <label for="password">Password</label>
        <input id="password" name="password" type="password" autocomplete="current-password" required>
        <button class="btn" type="submit">Sign In</button>
      </form>
      <p class="more-link">Don't have an account? <a href="/register">Register here</a>.</p>
    </section>`, user);
}

function renderRegisterForm({ error = '', name = '', email = '' } = {}, user = null) {
  const errHtml = error ? `<p class="alert alert-error" role="alert">${escapeHtml(error)}</p>` : '';
  return renderPage('Register', '/register', `
    <section class="section auth-section">
      <h1>Create Account</h1>
      <p class="subtitle">Register to view your portfolio dashboard.</p>
      ${errHtml}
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
    </section>`, user);
}

module.exports = { renderLoginForm, renderRegisterForm };
