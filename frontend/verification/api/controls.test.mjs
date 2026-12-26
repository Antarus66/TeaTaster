import { test } from 'node:test';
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
  for (const version of ['v1', 'v2']) {
    assert.deepEqual(operationPath('/api/' + version + '/wheels/current/'), {
      version,
      relative: 'wheels/current/',
    });
  }

  for (const path of ['/api/v3/wheels/current/', '/api/v2beta/', '/api//', 'wheels/current/']) {
    assert.throws(() => operationPath(path), /Unsupported API version/);
  }
});

test('strict evidence must include every named case, including replay and conflicts', () => {
  checkEvidence(plan, 'strict');
  assert.throws(() => checkEvidence(plan.slice(1), 'strict'));
  assert.throws(() =>
    checkEvidence(
      plan.map((item) => (item.name === 'replay' ? plan[0] : item)),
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
  const save = plan.find((item) => item.name === 'save');
  const replay = plan.find((item) => item.name === 'replay');
  const empty = plan.find((item) => item.name === 'logout');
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
  assert.ok(errors.some((item) => item.name === 'changedDraft'));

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
  delete paths['/api/v1/tastings/{id}/share/'].post.responses[428];
  assert.throws(() => checkInventory({ paths }), /Missing published contract/);
  const missingHead = plan.filter((item) => item.name !== 'headMember');
  assert.throws(() => checkEvidence(missingHead, 'strict'));
});

test('grant headers require a strong tag and no-store without leaking a location', () => {
  const expected = plan.find((item) => item.name === 'grant');
  const headers = {
    'content-type': 'application/json',
    'cache-control': 'no-store',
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
    'cache-control': 'no-store',
    allow: 'GET, HEAD, PATCH, OPTIONS',
    'accept-patch': 'application/json, application/x-www-form-urlencoded, multipart/form-data',
  };

  function inspect(name, body, changes = {}) {
    const expected = plan.find((item) => item.name === name);
    const send = async () => new Response(body, { headers: { ...headers, ...changes } });
    return inspectProtocol({ send, document: { cookie: '' } }, expected, expected.path, {});
  }

  await inspect('headPinned', '');
  await assert.rejects(inspect('headPinned', '{}'));
  await assert.rejects(inspect('headPinned', '', { allow: 'GET' }));
  await inspect('teaOptions', '{}');
  await assert.rejects(inspect('teaOptions', '{}', { 'accept-patch': 'application/json' }));
  await assert.rejects(inspect('teaOptions', '{}', { allow: 'GET, HEAD, OPTIONS' }));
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
  assert.equal(new Set(variants.map(key)).size, 19);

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
