const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createNamespace, isolateContext } = require('#browser/shared/isolation/index.js');

test('namespace and callback routing stay scoped to the loopback mock', async () => {
  const namespace = createNamespace();
  assert.match(namespace, /^[0-9a-f]{32}$/);
  assert.notEqual(namespace, createNamespace());
  let handler;
  const context = { route: async (_pattern, run) => (handler = run) };
  await assert.rejects(() => isolateContext(context, 'https://example.com', namespace));
  await assert.rejects(() => isolateContext(context, 'http://127.0.0.1:8000', 'invalid'));
  await isolateContext(context, 'http://127.0.0.1:8000', namespace);
  let forwarded;
  await handler({
    request: () => ({
      url: () => 'http://127.0.0.1:8000/accounts/github/login/callback/?code=fixture&state=state',
    }),
    continue: async ({ url }) => (forwarded = url),
  });
  const url = new URL(forwarded);
  assert.equal(url.searchParams.get('code'), 'fixture-' + namespace);
  assert.equal(url.searchParams.get('state'), 'state');
  let fallback = false;
  await handler({
    request: () => ({
      url: () => 'https://example.com/accounts/github/login/callback/?code=fixture',
    }),
    fallback: async () => (fallback = true),
  });
  assert.equal(fallback, true);
});
