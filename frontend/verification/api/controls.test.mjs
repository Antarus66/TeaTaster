import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';

import {
  plan,
  operationPath,
  checkEvidence,
  checkInventory,
  requireExecution,
} from '#verification/api/coverage.mjs';
import { checkResponse, inspectProtocol } from '#verification/api/live/protocol.mjs';
import { envelope, teaPage } from '#verification/api/live/negotiated/controls.mjs';

test('the collector selects only supported full versioned templates', () => {
  assert.deepEqual(operationPath('/api/v1/ready/'), { version: 'v1', relative: 'ready/' });
  assert.deepEqual(operationPath('/api/v2/wheels/current/'), {
    version: 'v2',
    relative: 'wheels/current/',
  });
  assert.deepEqual(
    plan
      .filter((item) => item.path.startsWith('/api/v1/') && item.outcome !== 'protocol')
      .map(({ name }) => name),
    ['ready', 'outage'],
  );

  for (const path of [
    '/api/v1/ready',
    '/api/v1/ready/extra/',
    '/api/v1/session/',
    '/api/v1/wheels/current/',
    '/api/v3/wheels/current/',
    '/api/v2beta/',
    '/api//',
    'wheels/current/',
  ]) {
    assert.throws(() => operationPath(path), /Unsupported API version/);
  }
});

test('strict evidence must include every named case, including replay and conflicts', () => {
  checkEvidence(plan, 'strict');
  assert.throws(() => checkEvidence(plan.slice(1), 'strict'));
  assert.throws(() =>
    checkEvidence(
      plan.map((item) => (item.name === 'vendor-replay' ? plan[0] : item)),
      'strict',
    ),
  );

  for (const mode of ['warn', 'off', undefined]) {
    assert.throws(() => checkEvidence(plan, mode));
  }
});

test('wrong status, template, media or skipped validation cannot count as success', () => {
  for (const change of [
    { status: 201 },
    { method: 'POST' },
    { path: '/wrong/' },
    { media: 'text/html' },
    { outcome: undefined },
    { outcome: 'invalid' },
    { outcome: 'gap' },
  ]) {
    assert.throws(() => checkEvidence([{ ...plan[0], ...change }, ...plan.slice(1)], 'strict'));
  }
});

test('a new operation or a retired response needs a deliberate case review', () => {
  assert.throws(() => checkInventory({ paths: {} }), /Missing published/);
  const added = { get: { responses: { 200: { content: { 'application/json': {} } } } } };
  assert.throws(() => checkInventory({ paths: { '/api/v1/new/': added } }), /Add or update live/);
});

test('a successful observation cannot conceal an omitted or incorrect validator call', () => {
  const save = plan.find((item) => item.name === 'vendor-save');
  const replay = plan.find((item) => item.name === 'vendor-replay');
  const empty = plan.find((item) => item.name === 'vendor-logout');
  const successful = { ...save, passed: true };
  requireExecution(save, [successful]);
  requireExecution(empty, []);
  assert.throws(() => requireExecution(save, []));
  assert.throws(() => requireExecution(save, [{ ...successful, passed: false }]));
  assert.throws(() => requireExecution(save, [successful, successful]));
  assert.throws(() => requireExecution(replay, [successful]));
  assert.throws(() => requireExecution(empty, [successful]));
});

test('every error needs its own successful validator execution', () => {
  const errors = plan.filter((item) => item.status >= 400 && item.outcome === 'valid');
  assert.ok(errors.some((item) => item.name === 'vendor-conflict'));

  for (const error of errors) {
    const checked = { ...error, passed: true };
    requireExecution(error, [checked]);
    assert.throws(() => requireExecution(error, []));
    assert.throws(() => requireExecution(error, [{ ...checked, passed: false }]));
    assert.throws(() => requireExecution(error, [{ ...checked, status: 200 }]));
    assert.throws(() => requireExecution(error, [checked, checked]));
  }
});

test('protocol checks supplement the exact published inventory', () => {
  const paths = {};

  for (const { method, path, status, media, outcome } of plan) {
    if (outcome === 'protocol') continue;

    const resource = (paths[path] ??= {});
    const operation = (resource[method.toLowerCase()] ??= { responses: {} });
    const response = (operation.responses[status] ??= media ? { content: {} } : {});

    if (media) response.content[media] = {};
  }

  checkInventory({ paths });
  delete paths['/api/v2/tastings/{id}/sharing/'].patch.responses[428];
  assert.throws(() => checkInventory({ paths }), /Missing published contract/);
  const missingHead = plan.filter((item) => item.name !== 'resource-session-head');
  assert.throws(() => checkEvidence(missingHead, 'strict'));
});

test('grant headers require a strong tag and no-store without leaking a location', () => {
  const expected = plan.find((item) => item.name === 'resource-grant-Private');
  const headers = {
    'content-type': 'application/json',
    'cache-control': 'no-store, no-transform',
    vary: 'Cookie, Accept',
    'accept-patch': 'application/json',
    etag: '"tag"',
  };
  const verify = (fields) => checkResponse(expected, new Response('{}', { headers: fields }));
  verify(headers);

  for (const change of [
    { etag: '' },
    { etag: 'W/"weak"' },
    { 'cache-control': 'public' },
    { location: '/unexpected' },
  ]) {
    assert.throws(() => verify({ ...headers, ...change }));
  }
});

test('HEAD and OPTIONS cannot pass with body or discovery regressions', async () => {
  const headers = {
    'content-type': 'application/json',
    'cache-control': 'no-store, no-transform',
    vary: 'Cookie, Accept',
    'accept-patch': 'application/json',
    allow: 'GET, HEAD, PATCH, OPTIONS',
  };

  function inspect(name, body, changes = {}) {
    const expected = plan.find((item) => item.name === name);
    const send = async () => new Response(body, { headers: { ...headers, ...changes } });
    return inspectProtocol({ send, document: { cookie: '' } }, expected, expected.path, {});
  }

  await inspect('headV2Pinned', '');
  await assert.rejects(inspect('headV2Pinned', '{}'));
  await assert.rejects(inspect('headV2Pinned', '', { allow: 'GET' }));
  await inspect('resource-tea-methods', '{}');
  await assert.rejects(inspect('resource-tea-methods', '{}', { 'accept-patch': 'text/html' }));
  await assert.rejects(inspect('resource-tea-methods', '{}', { allow: 'GET, HEAD, OPTIONS' }));
});

test('problem details cannot count as legacy JSON or a different version', () => {
  const expected = {
    method: 'GET',
    path: '/api/v2/wheels/current/',
    status: 404,
    media: 'application/problem+json',
    outcome: 'valid',
  };
  const observed = { ...expected, passed: true };
  requireExecution(expected, [observed]);

  for (const override of [
    { path: '/api/v1/wheels/current/' },
    { media: 'application/json' },
    { status: 200 },
  ]) {
    assert.throws(() => requireExecution(expected, [{ ...observed, ...override }]));
  }
});

test('resource proof, method and empty outcomes cannot substitute for one another', async () => {
  const { resourceCases } = await import('#verification/api/resources.mjs');
  const cases = resourceCases();
  assert.equal(new Set(Object.values(cases)).size, 92);
  assert.equal(cases['resource-state-Active'], 'GET /api/v2/tastings/{id}/state/ 200');
  assert.equal(cases['resource-move-Trashed'], 'PATCH /api/v2/tastings/{id}/state/ 200');
  assert.equal(cases['resource-purge-Confirmed'], 'POST /api/v2/trash/purges/ 204');
  const [method, path] = cases['resource-move-Trashed'].split(' ');
  const actual = { method, path, status: 200, media: 'application/json', outcome: 'valid' };
  assert.throws(() => requireExecution(actual, [{ ...actual, method: 'GET', passed: true }]));
});

test('all negotiated successes have independent JSON and envelope observations', () => {
  const media = 'application/vnd.tea-taster+json';
  const variants = plan.filter((item) => item.media === media && item.outcome === 'valid');
  const key = ({ method, path, status }) => [method, path, status].join(' ');
  assert.equal(new Set(variants.map(key)).size, 41);

  for (const variant of variants) {
    const json = plan.find(
      (item) => key(item) === key(variant) && item.media === 'application/json',
    );
    assert.ok(json);
    assert.throws(() => requireExecution(variant, [{ ...json, passed: true }]));
    assert.throws(() => requireExecution(json, [{ ...variant, passed: true }]));
  }
});

test('tea creation supplies a strong validator for both representations', () => {
  for (const media of ['application/json', 'application/vnd.tea-taster+json']) {
    const expected = { method: 'POST', path: '/api/v2/teas/', status: 201, media };
    const headers = {
      'content-type': media,
      'cache-control': 'no-store, no-transform',
      vary: 'Accept, Cookie',
      etag: '"tea"',
    };
    const check = (values) =>
      checkResponse(
        expected,
        new Response('{}', { status: 201, headers: { ...headers, ...values } }),
      );
    check({});

    for (const change of [
      { etag: '' },
      { etag: 'W/"weak"' },
      { 'cache-control': 'no-store' },
      { 'content-encoding': 'gzip' },
    ]) {
      assert.throws(() => check(change));
    }
  }
});

test('negotiated controls preserve cursor scope and public responses stay terminal', () => {
  const query = '?archived=false';
  const href = '/api/v2/teas/' + query;
  const next = href + '&cursor=opaque';
  const value = {
    data: { results: [], next: 'opaque' },
    _links: { self: { href }, next: { href: next } },
    _items: {},
    _actions: {},
  };
  const page = { data: value, link: '<' + next + '>; rel="next"' };
  teaPage(page, query);
  assert.throws(() => teaPage({ ...page, link: null }, query));
  assert.throws(() => teaPage({ ...page, data: { ...value, _items: undefined } }, query));
  value.data.next = 'different';
  assert.throws(() => teaPage(page, query));

  const terminal = { data: {}, _links: {}, _actions: {} };
  envelope(terminal, {});
  assert.throws(() => envelope({ ...terminal, _links: { self: { href } } }, {}));
  assert.throws(() => envelope({ ...terminal, _actions: { share: {} } }, {}));
});

test('retired probes reject forwarding, redirects, mutation, omissions and repeated methods', async () => {
  const { checkRetired, inspectRetired } = await import('#verification/api/live/retired.mjs');
  const ids = { id: 5, tea: 2, wheel: 1, token: 'never-report' };
  const cookie = 'csrftoken=csrf; sessionid=member';
  async function run(status = 404, content = '{}', headers = {}, mutate = false) {
    let count = 0;
    async function send(path, { method }) {
      assert.ok(path.startsWith('/api/v1/') && !path.includes('ready') && !path.includes('{'));
      count++;
      return new Response(method === 'HEAD' ? null : content, {
        status,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'private, no-store',
          ...headers,
        },
      });
    }
    return inspectRetired({ document: { cookie }, send }, ids, async () =>
      mutate ? String(count) : 'unchanged',
    );
  }
  const results = await run();
  assert.equal(results.length, 210);
  const original = JSON.parse(
    readFileSync(
      new URL('../../../testing/backend/reference/schema.json', import.meta.url),
      'utf8',
    ),
  );
  const historical = Object.keys(original.paths).filter((path) => path !== '/api/v1/ready/');
  const expected = historical.flatMap((path) =>
    [path, path.slice(0, -1)].flatMap((route) =>
      ['GET', 'HEAD', 'POST', 'PATCH', 'DELETE', 'OPTIONS', 'PUT'].map(
        (method) => method + ' ' + route,
      ),
    ),
  );
  assert.deepEqual(new Set(results.map((row) => row.method + ' ' + row.path)), new Set(expected));

  assert.ok(!JSON.stringify(results).includes(ids.token));
  checkRetired(results);
  assert.throws(() => checkRetired(results.slice(1)));
  assert.throws(() => checkRetired([results[1], ...results.slice(1)]));
  assert.throws(() => checkRetired([{ ...results[0], status: 200 }, ...results.slice(1)]));
  await assert.rejects(run(301));
  await assert.rejects(run(404, '{"detail":"Not found."}'));
  await assert.rejects(run(404, '{}', { 'Content-Type': 'text/html' }));
  await assert.rejects(run(404, '{}', { Location: '/api/v2/' }));
  await assert.rejects(run(404, '{}', { 'Set-Cookie': 'sessionid=changed' }));
  await assert.rejects(run(404, '{}', {}, true));
});
