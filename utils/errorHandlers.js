const { escapeHtml } = require('./format');
const { renderPage } = require('../views/layout');

function notFoundHandler(req, res) {
  if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'Route not found' });
  const body = `<section class="section"><h1>404</h1><p><code>${escapeHtml(req.path)}</code> not found.</p></section>`;
  return res.status(404).send(renderPage('Not Found', '', body, req.user));
}

function errorHandler(err, req, res, next) {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON body' });
  console.error(err);
  if (req.path.startsWith('/api/')) return res.status(500).json({ error: 'Internal server error' });
  const body = '<section class="section"><h1>500</h1><p>Server error.</p></section>';
  return res.status(500).send(renderPage('Error', '', body, req.user));
}

module.exports = { notFoundHandler, errorHandler };
