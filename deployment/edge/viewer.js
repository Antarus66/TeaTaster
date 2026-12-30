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

// CloudFront verifies the signature and expiry with the behavior's trusted
// key group. Require the custom cookie form and reject ambiguous input here.
function operatorCookies(cookies) {
  const names = ['CloudFront-Policy', 'CloudFront-Signature',
    'CloudFront-Key-Pair-Id', 'CloudFront-Hash-Algorithm'];
  for (let i = 0; i < names.length; i++) {
    const cookie = cookies[names[i]];
    if (!cookie || !cookie.value || cookie.multiValue) return false;
  }
  return !cookies['CloudFront-Expires'] && cookies['CloudFront-Hash-Algorithm'].value === 'SHA256';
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
    if (request.uri.startsWith('/staff-access')) {
      if ((request.uri !== '/staff-access/begin' && request.uri !== '/staff-access/finish') ||
          request.method !== 'POST' || Object.keys(request.querystring).length ||
          headers['content-encoding'] || !operatorCookies(request.cookies) ||
          (request.cookies['__Host-tea_staff_attempt'] && request.cookies['__Host-tea_staff_attempt'].multiValue)) return reject(403);
    }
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
