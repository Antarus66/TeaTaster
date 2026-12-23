// Only on the disposable web network. Exercise a genuine Next error render
// without installing a diagnostic endpoint in the production application.
const conf = require('./.next/required-server-files.json').config;
process.env.__NEXT_PRIVATE_STANDALONE_CONFIG = JSON.stringify(conf);
const next = require('next')({ dev: false, customServer: false, conf });
const cases = require('/tmp/csp-cases.json');
const { createServer } = require('node:http');
createServer(async (req, res) => {
  const name = req.url.split('/').pop();
  if (name === 'server-error') {
    res.statusCode = 500;
    await next.renderError(new Error('fixture'), req, res, '/unavailable', {});
    return;
  }
  const [type, values] = cases[name];
  res.setHeader('Content-Type', type);
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Content-Security-Policy', 'default-src *');
  res.setHeader('Content-Security-Policy-Report-Only', 'default-src *');
  res.setHeader('X-Tea-CSP-Mode', 'off');
  if (values.length) res.setHeader('X-Tea-Style-Nonce', values);
  const stripped = ['x-tea-style-nonce', 'x-tea-csp-mode', 'content-security-policy',
    'content-security-policy-report-only'].every(key => !(key in req.headers));
  res.end(stripped && req.headers['x-forwarded-proto'] === 'https' &&
    req.headers.host === 'tea.example.test' ? 'ok' : 'failed');
}).listen(3001);
