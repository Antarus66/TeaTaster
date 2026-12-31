import test from 'node:test';
import assert from 'node:assert/strict';
import { isDeepStrictEqual } from 'node:util';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

import { examples } from '#verification/openapi/cases/examples.mjs';
import { checkExamples } from '#verification/openapi/cases/check.mjs';
import { key } from '#verification/openapi/inventory.mjs';
import { files } from '#verification/openapi/pair.mjs';

const media = 'application/vnd.tea-taster+json';
const vendor = examples.filter((row) => row.media === media);
const { operations } = createRequire(import.meta.url)(resolve(files.validators));

function sample(method, route, status = 200) {
  const id = [method, '/api/v2/' + route, status, media].join(' ');
  const row = vendor.find((example) => key(example) === id);
  assert.ok(row, id);
  return row;
}

test('each negotiated success keeps its plain data, method and status, adding bad controls', () => {
  const plain = examples.filter(
    ({ media, path, status }) =>
      media === 'application/json' && path.startsWith('/api/v2/') && status < 300,
  );
  assert.equal(vendor.length, 31);
  assert.equal(plain.length, vendor.length);

  for (const row of plain) {
    const id = key({ ...row, media });
    const envelope = vendor.find((candidate) => key(candidate) === id);
    assert.ok(envelope, id);

    for (const value of row.valid) {
      assert.ok(
        envelope.valid.some(({ data }) => isDeepStrictEqual(data, value)),
        id,
      );
    }

    assert.equal(envelope.invalidPaths.length, envelope.invalid.length, id);
    assert.ok(
      envelope.invalidPaths.some((path) => path.startsWith('/data')),
      id,
    );
    assert.ok(
      envelope.invalidPaths.some((path) => path.startsWith('/_links')),
      id,
    );
    assert.ok(
      envelope.invalidPaths.some((path) => path.startsWith('/_actions')),
      id,
    );
  }
});

test('negotiated examples cover both sides of each ownership and lifecycle transition', () => {
  const actions = (row) => row.valid.map(({ _actions }) => Object.keys(_actions).sort());
  const session = sample('GET', 'session/');
  const guestActions = ['sign-in-facebook', 'sign-in-github', 'sign-in-google'];
  const memberActions = ['create-tea', 'save-tasting', 'sign-out'];
  assert.deepEqual(actions(session), [
    guestActions,
    ['sign-in-facebook', 'sign-in-github'],
    ['sign-in-github'],
    [],
    memberActions,
    memberActions,
    memberActions,
    guestActions,
  ]);
  assert.ok(
    session.valid.some(
      ({ data }) =>
        data.feature_flags?.tasting_styles === true && data.user?.premium_styles === false,
    ),
  );
  assert.equal(session.valid.at(-1)._links.help.href, '/help/');
  assert.deepEqual(actions(sample('PATCH', 'tastings/{id}/state/')), [
    ['move-to-trash'],
    ['restore'],
  ]);
  assert.deepEqual(actions(sample('PATCH', 'tastings/{id}/sharing/')), [
    ['enable-sharing'],
    ['change-note-consent', 'disable-sharing'],
    ['change-note-consent', 'disable-sharing'],
  ]);
  assert.deepEqual(actions(sample('GET', 'trash/')), [[], ['purge']]);
  assert.deepEqual(actions(sample('GET', 'teas/{id}/')), [['archive', 'edit-tea']]);
  assert.deepEqual(actions(sample('PATCH', 'teas/{id}/')), [['edit-tea', 'reactivate']]);

  for (const { _links, _actions } of sample('GET', 'public/tastings/{token}/').valid) {
    assert.deepEqual(_links, {});
    assert.deepEqual(_actions, {});
  }
});

test('all pages have row controls and separate failure controls for links and item actions', () => {
  for (const route of ['teas/', 'tastings/', 'trash/']) {
    const { valid, invalidPaths } = sample('GET', route);

    for (const { data, _items } of valid) {
      assert.deepEqual(
        Object.keys(_items),
        data.results.map(({ id }) => String(id)),
      );
    }

    assert.ok(invalidPaths.includes('/_items'));
    assert.ok(
      invalidPaths.some((field) => field.startsWith('/_items/') && field.endsWith('/href')),
    );
  }
});

test('both negotiated receipts reject a string at /data/id, even when the data is ignored', () => {
  for (const status of [200, 201]) {
    const row = sample('POST', 'tastings/', status);
    const index = row.invalidPaths.indexOf('/data/id');
    assert.ok(index >= 0);
    const value = structuredClone(row.valid[0]);
    value.data.id = String(value.data.id);
    assert.deepEqual(row.invalid[index], value);
    assert.equal(
      row.valid.some(({ _links }) => !_links.review),
      status === 200,
    );
  }
});

test('generated validators check each vendor example and reject the plain representation', () => {
  const validators = operations.filter((row) => row.media === media);
  assert.equal(checkExamples(validators, vendor), 31);

  for (const row of vendor) {
    const matching = validators.find((candidate) => key(candidate) === key(row));
    assert.equal(matching.validate(row.valid[0].data), false, key(row));
    const plain = operations.find(
      (candidate) => key(candidate) === key({ ...row, media: 'application/json' }),
    );
    assert.throws(() => checkExamples([plain], [row]), /Missing validator or duplicate case/);
  }
});
