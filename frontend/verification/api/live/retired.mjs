import { strict as assert } from 'node:assert';

import { compose } from '#verification/api/stack.mjs';

// Separate from every generated operation and validator. Probe while the member has
// an active tasting and a real share link, never persisting identifiers or bodies.
const paths = [
  'session',
  'logout',
  'tea-types',
  'teas',
  'teas/{id}',
  'tastings',
  'tastings/{id}',
  'tastings/{id}/trash',
  'tastings/{id}/restore',
  'tastings/{id}/share',
  'public/tastings/{token}',
  'trash',
  'trash/empty',
  'wheels/current',
  'wheels/{id}',
];
const methods = ['GET', 'HEAD', 'OPTIONS', 'POST', 'PUT', 'PATCH', 'DELETE'];
const checks = paths.flatMap((route) =>
  ['', '/'].flatMap((suffix) =>
    methods.map((method) => ({ method, path: '/api/v1/' + route + suffix, status: 404 })),
  ),
);

export function checkRetired(results) {
  assert.deepEqual(results, checks);
}

// Compute both snapshots in the disposable API container. No session or product
// data crosses this process boundary or appears in the saved verification report.
export async function databaseSnapshot(project) {
  const command = [
    'from hashlib import sha256',
    'from django.apps import apps',
    'from django.contrib.sessions.models import Session',
    'models=[Session,*apps.get_app_config("tea").get_models(include_auto_created=True)]',
    'rows=[list(model._base_manager.order_by("pk").values()) for model in models]',
    'print(sha256(repr(rows).encode()).hexdigest())',
  ].join('; ');
  const output = await compose(project, [
    'exec',
    '-T',
    'api',
    'python',
    'manage.py',
    'shell',
    '-c',
    command,
  ]);
  const digest = output.split('\n').at(-1);
  assert.match(digest, /^[a-f0-9]{64}$/);
  return digest;
}

export async function inspectRetired(session, ids, snapshot) {
  const cookie = session.document.cookie;
  const csrf = cookie.match(/(?:^|; )csrftoken=([^;]+)/)?.[1];
  assert.ok(csrf && /(?:^|; )sessionid=[^;]+/.test(cookie));
  const before = await snapshot();
  const results = [];

  for (const { method, path } of checks) {
    const id = path.startsWith('/api/v1/teas/')
      ? ids.tea
      : path.startsWith('/api/v1/wheels/')
        ? ids.wheel
        : ids.id;
    const url = path.replace('{id}', id).replace('{token}', encodeURIComponent(ids.token));
    const write = !['GET', 'HEAD', 'OPTIONS'].includes(method);
    const headers = { 'Content-Type': 'application/json', 'X-CSRFToken': csrf };
    const response = await session.send(url, { method, headers, body: write ? '{}' : undefined });
    assert.equal(response.status, 404);
    assert.equal(response.redirected, false);

    for (const field of ['location', 'set-cookie', 'allow', 'etag']) {
      assert.equal(response.headers.has(field), false);
    }

    // The local edge returns exactly {}. A forwarded Django error or web fallback
    // also carrying status 404 must fail.
    assert.equal(response.headers.get('content-type')?.split(';')[0], 'application/json');
    assert.match(response.headers.get('cache-control'), /\bno-store\b/);
    assert.equal(await response.text(), method === 'HEAD' ? '' : '{}');
    assert.equal(session.document.cookie, cookie);
    results.push({ method, path, status: response.status });
  }

  assert.equal(await snapshot(), before);
  checkRetired(results);
  return results;
}
