import test from 'node:test';
import assert from 'node:assert/strict';

import { generate } from '#verification/openapi/compile.mjs';
import { review } from '#verification/openapi/document.mjs';
import { compare, inventory } from '#verification/openapi/inventory.mjs';
import { fixture, json, path, response, route } from '#verification/openapi/tests/fixture.mjs';

test('equivalent inputs are stable, changed operations and nested schemas update both outputs', async () => {
  const doc = fixture();
  const original = await generate(doc);
  const shuffled = structuredClone(doc);
  shuffled.paths = Object.fromEntries(Object.entries(shuffled.paths).reverse());
  assert.deepEqual(await generate(shuffled), original);

  const vendor = 'application/vnd.tea+json';
  doc.components.responses = { Uploaded: response({ type: 'integer', format: 'int64' }) };
  doc.paths[path].post = {
    operationId: 'v2_upload',
    responses: {
      201: { $ref: '#/components/responses/Uploaded' },
      202: {
        description: 'Accepted',
        content: {
          [vendor]: { schema: { type: 'number', format: 'double' } },
          [json]: { schema: { type: 'array', items: { type: 'string', format: 'uuid' } } },
        },
      },
      204: { description: 'Empty' },
    },
  };
  const added = await generate(doc);
  const keys = added.rows
    .filter((r) => r.path === path && r.method === 'POST')
    .map((r) => [r.status, r.media]);
  assert.deepEqual(keys, [
    ['201', json],
    ['202', json],
    ['202', vendor],
    ['204', null],
  ]);
  assert.notEqual(added.types, original.types);
  assert.notEqual(added.validators, original.validators);
  assert.match(added.types, /user: components\['schemas'\]\['Account'\] \| null/);
  assert.doesNotMatch(added.types, /root: unknown/);
  assert.ok(!/\beval\(|new Function\(|\bfetch\(/.test(added.validators));
});

test('rejects unknown formats, unsupported media and ambiguous paths', async () => {
  const doc = fixture();
  const ok = doc.paths[path].get.responses[200];
  ok.content[json].schema = { type: 'string', format: 'undocumented' };
  await assert.rejects(generate(doc), /GET .*extra.*unknown format/);
  ok.content['text/plain'] = ok.content[json];
  assert.throws(() => inventory(review(doc)), /Unsupported representation/);
  delete ok.content['text/plain'];
  doc.paths['/api/v2/wheels/{slug}/'] = {
    get: { ...doc.paths['/api/v2/wheels/{id}/'].get, operationId: 'v2_alias' },
  };
  assert.throws(() => inventory(review(doc)), /Ambiguous routes/);
});

test('unexplained gaps and obsolete or broadened rules block generation', () => {
  const changes = [
    (doc) => {
      doc.paths[path].get.responses[200] = response({
        type: 'array',
        items: { type: 'object', properties: { child: {} } },
      });
    },
    (doc) => {
      doc.paths[path].get.responses[200] = { description: 'Unknown body' };
    },
    (doc) => {
      doc.components.schemas.PublicWheel.properties.root = {};
    },
    (doc) => {
      doc.paths[route].patch.responses[409] = { description: 'No response body' };
    },
    (doc) => {
      doc.paths['/api/v2/tastings/'].post.responses[409] = { description: 'No response body' };
    },
    (doc) => {
      doc.components.schemas.Wheel.properties.root = {};
    },
    (doc) => {
      doc.paths['/api/v2/trash/purges/'].post.responses[400] = response({
        type: 'object',
        additionalProperties: {},
      });
    },
  ];

  for (const change of changes) {
    const doc = fixture();
    change(doc);
    assert.throws(() => inventory(review(doc)), /schema gap|Missing body|stale/);
  }
});

test('comparison detects dropped lookup keys and validators including empty-body confusion', () => {
  const rows = inventory(review(fixture()));
  const emitted = rows.map(({ schema, ...row }) => ({
    ...row,
    validate: schema ? 'function' : null,
  }));
  compare(rows, emitted);
  assert.throws(() => compare(rows, emitted.slice(1)), /Incomplete/);
  const missing = structuredClone(emitted);
  missing.find((row) => row.media).validate = null;
  assert.throws(() => compare(rows, missing), /validator/);
  emitted.find((row) => row.status === '204').validate = 'function';
  assert.throws(() => compare(rows, emitted), /validator/);
});

test('versioned routes have distinct rows and reject unregistered versions', () => {
  const doc = fixture();
  const current = '/api/v2/wheels/current/';
  delete doc.paths[current].get.operationId;
  assert.throws(() => inventory(review(doc)), /operation/);
  doc.paths[current].get.operationId = 'v2_current_wheel';
  const paths = inventory(review(doc)).map((row) => row.path);
  assert.ok(paths.includes(current) && paths.includes('/api/v2/wheels/{id}/'));

  for (const version of ['v3', 'v02', 'v2beta']) {
    const invalid = structuredClone(doc);
    invalid.paths['/api/' + version + '/wheels/current/'] = doc.paths[current];
    assert.throws(() => inventory(review(invalid)), /Unsupported route/);
  }
});

test('only an exact contract with its own operation ID may share a dispatch identity', () => {
  const doc = fixture();
  const first = { ...doc.paths[path].get, operationId: 'v2_read' };
  const alternate = {
    ...structuredClone(first),
    operationId: 'v2_moved',
    'x-tea-operation': 'v2_read',
  };
  doc.paths['/api/v2/first/'] = { get: first };
  doc.paths['/api/v2/second/'] = { get: alternate };
  const rows = inventory(review(doc)).filter((row) =>
    ['/api/v2/first/', '/api/v2/second/'].includes(row.path),
  );
  assert.equal(rows.length, 2);
  assert.ok(rows.every((row) => row.operation === 'v2_read'));
  alternate.operationId = 'v2_read';
  assert.throws(() => inventory(review(doc)), /operation/);
  alternate.operationId = 'v2_moved';
  alternate.responses[200] = response({ type: 'integer' });
  assert.throws(() => inventory(review(doc)), /operation/);
});

test('the readiness exception grants no product path, write method or alternate v1 registration', () => {
  const operation = {
    responses: { 200: response({ type: 'string' }), 503: response({ type: 'string' }) },
  };
  const doc = fixture();
  doc.paths = { '/api/v1/ready/': { get: operation } };
  assert.equal(inventory(review(doc)).length, 2);

  for (const path of [
    '/api/v1/session/',
    '/api/v1/ready',
    '/api/v1/ready/extra/',
    '/api/v1/{id}/',
    '/api/v1/schema/',
  ]) {
    const bad = structuredClone(doc);
    bad.paths[path] = { get: operation };
    assert.throws(() => inventory(review(bad)), /Unsupported route/);
    bad.paths[path] = {};
    assert.throws(() => inventory(review(bad)), /Unsupported route/);
  }

  doc.paths['/api/v1/ready/'].post = operation;
  assert.throws(() => inventory(review(doc)), /Unsupported route/);
});
