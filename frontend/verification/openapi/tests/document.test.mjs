import test from 'node:test';
import assert from 'node:assert/strict';

import { fetchSchema, review } from '#verification/openapi/document.mjs';
import { fixture } from '#verification/openapi/tests/fixture.mjs';

test('single request with vendor negotiation, bounded wait and no redirects', async () => {
  for (const port of [undefined, '8321']) {
    let calls = 0;
    const value = await fetchSchema(port, (url, { headers, signal, redirect }) => {
      calls++;
      assert.equal(url, 'http://127.0.0.1:' + (port ?? '8080') + '/api/v1/schema/?format=json');
      assert.equal(headers.Accept, 'application/vnd.oai.openapi+json');
      assert.equal(redirect, 'manual');
      assert.ok(signal instanceof AbortSignal);
      return Response.json(fixture(), {
        headers: { 'Content-Type': 'application/vnd.oai.openapi+json; charset=UTF-8' },
      });
    });
    assert.equal(calls, 1);
    assert.deepEqual(value, fixture());
  }

  for (const port of ['', '0', '65536', '80/path', '-1', ' 8321']) {
    await assert.rejects(fetchSchema(port), /TEA_SCHEMA_PORT/);
  }
});

test('rejects inaccessible and malformed sources without echoing content', async () => {
  for (const status of [301, 401, 403, 404, 500]) {
    await assert.rejects(
      fetchSchema('8080', () => new Response('private', { status })),
      new RegExp('HTTP ' + status),
    );
  }

  for (const type of ['text/html', 'application/json']) {
    await assert.rejects(
      fetchSchema('8080', () => new Response('private', { headers: { 'Content-Type': type } })),
      (error) => error.message.includes('JSON') && !error.message.includes('private'),
    );
  }

  await assert.rejects(
    fetchSchema('8080', async () => {
      throw Error('private');
    }),
    /unavailable/,
  );
  await assert.rejects(
    fetchSchema(
      '8080',
      async (url, { signal }) => {
        await new Promise((resolve) => setTimeout(resolve, 10));
        signal.throwIfAborted();
      },
      1,
    ),
    /timed out/,
  );
});

test('contract identity, nonempty paths and component definitions and local references', () => {
  const source = fixture();

  for (const doc of [
    null,
    {},
    { ...source, openapi: '3.1.0' },
    { ...source, info: { title: 'Elsewhere' } },
    { ...source, components: { schemas: {} } },
    { ...source, paths: {} },
  ]) {
    assert.throws(() => review(doc), /Tea Taster/);
  }

  for (const ref of ['https://invalid.invalid/schema.json', '#/components/schemas/Absent']) {
    source.components.schemas.Invalid = { $ref: ref };
    assert.throws(() => review(source), /reference/);
  }
});

test('guest rule is narrow, leaves other compositions and original data intact', () => {
  const doc = fixture();
  const user = doc.components.schemas.Session.properties.user;
  doc.components.schemas.Other = structuredClone(user);
  const original = structuredClone(doc);
  const reviewed = review(doc);
  assert.deepEqual(reviewed.components.schemas.Other, user);
  assert.deepEqual(reviewed.components.schemas.Session.properties.user.anyOf, [
    user.allOf[0],
    { type: 'null' },
  ]);
  assert.deepEqual(doc, original);
  doc.components.schemas.Session.required = ['csrf'];
  assert.throws(() => review(doc), /compatibility/);
  doc.components.schemas.Session.required = ['user', 'csrf'];
  user.nullable = false;
  assert.throws(() => review(doc), /compatibility/);
});

test('only the required saved profile drawing accepts an explicit null', () => {
  const doc = fixture();
  const drawing = { $ref: '#/components/schemas/ProfileDrawing' };
  const entry = { allOf: [drawing], nullable: true };
  doc.components.schemas.ProfileDrawing = { type: 'object' };
  const face = { type: 'object', properties: { drawing: entry }, required: ['drawing'] };
  doc.components.schemas.ProfileFace = face;
  const reviewed = review(doc);
  assert.deepEqual(reviewed.components.schemas.ProfileFace.properties.drawing, {
    anyOf: [drawing, { type: 'null' }],
  });
  assert.equal(face.properties.drawing, entry);
  face.required = [];
  assert.throws(() => review(doc), /compatibility/);
  face.required = ['drawing'];
  entry.nullable = false;
  assert.throws(() => review(doc), /compatibility/);
});
