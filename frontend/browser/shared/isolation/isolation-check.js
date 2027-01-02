const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
  createNamespace,
  fixtureCode,
  isolateContext,
} = require('#browser/shared/isolation/index.js');

test('fixture codes are distinct and scoped to the loopback mock', () => {
  const namespace = createNamespace();
  const context = {};
  const callback = new URL('http://127.0.0.1:8000/accounts/github/login/callback/');
  assert.match(namespace, /^[0-9a-f]{32}$/);
  assert.notEqual(namespace, createNamespace());
  assert.equal(fixtureCode(context, callback), 'fixture');
  assert.throws(() => isolateContext(context, 'https://example.com', namespace));
  assert.throws(() => isolateContext(context, 'http://127.0.0.1:8000', 'invalid'));
  isolateContext(context, callback.origin, namespace);
  assert.equal(fixtureCode(context, callback), 'fixture-' + namespace);
  assert.equal(fixtureCode({}, callback), 'fixture');
  assert.throws(() =>
    fixtureCode(context, new URL('/accounts/github/login/callback/', 'https://example.com')),
  );
  assert.throws(() => fixtureCode(context, new URL('/api/v2/account/', callback)));
});
