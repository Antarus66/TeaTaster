// CloudFront Functions, JavaScript runtime 2.0. No request or state logging.
import cf from 'cloudfront';
const crypto = require('crypto');
const store = cf.kvs();
const host = '__PUBLIC_HOST__';
const hex = /^[0-9a-f]{64}$/;
const tester = '__Host-tea_tester';

function reject(statusCode, method) {
  const response = {
    statusCode,
    headers: {
      'cache-control': { value: 'private, no-store' },
      'content-type': { value: 'application/json' },
      'referrer-policy': { value: 'no-referrer' },
      'x-robots-tag': { value: 'noindex' },
    },
  };
  if (statusCode === 404 && method !== 'HEAD') response.body = '{}';
  return response;
}

function allowed(state, cookie) {
  if (state.mode === 'open') return state.expires === undefined;
  const now = Math.floor(Date.now() / 1000);
  if (state.mode === 'opening') {
    return Number.isInteger(state.expires) && state.expires > now && state.expires <= now + 120;
  }
  if (state.mode !== 'test' || !cookie || cookie.multiValue) return false;

  if (!Number.isInteger(state.expires) || state.expires <= now || state.expires > now + 900) return false;
  if (!hex.test(cookie.value) || !hex.test(state.testerDigest)) return false;
  return crypto.createHash('sha256').update(cookie.value).digest('hex') === state.testerDigest;
}

// Reject malformed browser requests before they consume the shared attempt limit.
// The broker still checks the origin secret, deployment, body and single-use proof.
function single(field, value) {
  return field && !field.multiValue && field.value === value;
}

function staffRequest(request) {
  const headers = request.headers;
  const attempt = request.cookies['__Host-tea_staff_attempt'];
  const proof = headers['x-tea-csrf'];
  if (request.method !== 'POST' || Object.keys(request.querystring).length ||
      headers['content-encoding'] ||
      !single(headers.origin, 'https://' + host) ||
      !single(headers['sec-fetch-site'], 'same-origin') ||
      !single(headers['content-type'], 'application/json') ||
      (attempt && (attempt.multiValue || !hex.test(attempt.value)))) return false;
  if (request.uri === '/staff-access/begin') return single(proof, 'begin');
  return request.uri === '/staff-access/finish' && attempt &&
    proof && !proof.multiValue && hex.test(proof.value);
}

async function handler(event) {
  try {
    const request = event.request;
    const headers = request.headers;
    if (!headers.host || headers.host.value !== host || headers.host.multiValue) return reject(403);
    if (/^\/api\/v1(?:\/|$)/.test(request.uri)) return reject(404, request.method);

    const state = await store.get('admission', { format: 'json' });
    if (!state || state.version !== 1 || state.host !== host ||
        typeof state.deployment !== 'string' || !hex.test(state.deployment)) return reject(503);

    const cookie = request.cookies[tester];
    delete request.cookies[tester];
    if (!allowed(state, cookie)) return reject(503);
    if (!event.viewer || !event.viewer.ip) return reject(403);

    // The origin request policy only forwards the application allowlist.
    delete headers['x-tea-staff-origin'];
    if (request.uri.startsWith('/staff-access') && !staffRequest(request)) return reject(403);
    delete headers['x-tea-origin'];
    delete headers['x-tea-staff'];
    delete headers['cloudfront-forwarded-proto'];
    headers['x-tea-viewer'] = { value: event.viewer.ip };
    headers['x-tea-deployment'] = { value: state.deployment };
    return request;
  } catch (error) {
    return reject(503);
  }
}
