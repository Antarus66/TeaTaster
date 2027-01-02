import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

import { checkExamples, checkClientTests } from '#verification/openapi/cases/check.mjs';
import { examples, resourceExamples } from '#verification/openapi/cases/examples.mjs';
import { key } from '#verification/openapi/inventory.mjs';
import { files } from '#verification/openapi/pair.mjs';

const { operations } = createRequire(import.meta.url)(resolve(files.validators));

test('the v2 resource matrix names 29 operations, with dismissal, logout, erasure and purge empty', () => {
  const cases = resourceExamples();
  const routes = cases.map(({ method, path }) => method + ' ' + path);
  assert.equal(new Set(routes).size, 29);
  assert.equal(cases.length, 140);
  assert.equal(new Set(cases.map(key)).size, cases.length);
  assert.deepEqual(
    cases
      .filter((row) => row.media === null)
      .map(key)
      .sort(),
    [
      'DELETE /api/v2/account/ 204 -',
      'DELETE /api/v2/session/ 204 -',
      'POST /api/v2/account/terms/dismissals/ 204 -',
      'POST /api/v2/trash/purges/ 204 -',
    ],
  );

  for (const route of new Set(routes)) {
    const responses = cases.filter((_, index) => routes[index] === route);
    assert.ok(
      responses.some((row) => row.status === '406'),
      route,
    );
    assert.ok(
      responses.some((row) => row.status.startsWith('2')),
      route,
    );
  }

  for (const row of cases) {
    assert.ok(row.path.startsWith('/api/v2/'));

    if (row.status === '204') continue;

    assert.equal(
      row.media,
      row.status.startsWith('2') ? 'application/json' : 'application/problem+json',
    );
    assert.ok(row.valid.length && row.invalid.length, key(row));
    assert.equal(row.invalidPaths.length, row.invalid.length, key(row));
  }
});

test('identical tasting shapes cannot substitute a different method or rejection field', () => {
  const path = '/api/v2/tastings/{id}/';
  const detail = resourceExamples().filter((row) => row.path === path && row.status === '200');
  const read = detail.find((row) => row.method === 'GET');
  const write = detail.find((row) => row.method === 'PATCH');
  assert.deepEqual(read.valid, write.valid);
  const compatible = [operations.find((row) => key(row) === key(read))];
  assert.equal(checkExamples(compatible, [read]), 1);
  assert.throws(
    () => checkExamples(compatible, [write]),
    /Missing validator or duplicate case PATCH/,
  );
  const wrongField = structuredClone(read);
  wrongField.invalidPaths[0] = '/wheel/root';
  assert.throws(() => checkExamples(compatible, [wrongField]), /Wrong rejection field/);
});

test('a v2 empty response cannot include examples of a JSON body', () => {
  const empty = resourceExamples().find((row) => row.method === 'DELETE' && row.status === '204');
  const operation = { ...empty, validate: null };
  assert.equal(checkExamples([operation], [empty]), 1);
  assert.throws(
    () => checkExamples([operation], [{ ...empty, valid: [{}] }]),
    /Body on empty response/,
  );
});

test('a v2 problem must match its documented HTTP status', () => {
  const problem = examples.find((row) => row.media === 'application/problem+json');
  const operation = operations.find((row) => key(row) === key(problem));
  const wrongStatus = { ...problem, valid: [{ ...problem.valid[0], status: 500 }] };
  assert.throws(() => checkExamples([operation], [wrongStatus]), /Wrong problem status/);
});

test('independent example coverage detects broken, omitted and skipped controls', () => {
  assert.equal(checkExamples(operations), operations.length);
  const receipt = operations.find(
    (row) => key(row) === 'POST /api/v2/tastings/ 201 application/json',
  );
  const altered = (validate) =>
    operations.map((row) => (row === receipt ? { ...row, validate } : row));
  assert.throws(() => checkExamples(altered(null)), /Missing validator/);
  assert.throws(() => checkExamples(altered(() => false)), /Valid response rejected/);
  assert.throws(
    () => checkExamples(altered(Object.assign(() => true, { errors: null }))),
    /Invalid response accepted/,
  );
  assert.throws(() => checkExamples(operations.slice(1)), /Missing validator/);
  assert.throws(() => checkExamples(operations, examples.slice(1)), /Missing required/);
  const skipped = structuredClone(examples);
  skipped[0].skip = true;
  assert.throws(() => checkExamples(operations, skipped), /Skipped case/);
});

test('204 dispatch must actually execute', () => {
  const success = { success: true, numPassedTests: 1, numTotalTests: 1 };
  const result = {
    title: '204 has no data and errors preserve status and detail',
    status: 'passed',
  };
  const report = { ...success, testResults: [{ assertionResults: [result] }] };
  assert.equal(checkClientTests(report), 1);
  result.status = 'pending';
  assert.throws(() => checkClientTests(report), /skipped/);
  result.status = 'passed';
  result.title = 'unrelated';
  assert.throws(() => checkClientTests(report), /Missing required/);
});

test('wheel roots require structural checks before the separate domain check', () => {
  const wheel = operations.find(
    (row) => key(row) === 'GET /api/v2/wheels/current/ 200 application/json',
  );
  assert.equal(
    wheel.validate({ id: 1, published: '2026-01-01T10:00:00Z', revision: 2, root: 7 }),
    false,
  );
});

test('readiness is the only supported v1 contract and retired validators fail coverage', () => {
  const retained = examples.filter((row) => row.path.startsWith('/api/v1/'));
  assert.deepEqual(retained.map(key), [
    'GET /api/v1/ready/ 200 application/json',
    'GET /api/v1/ready/ 503 application/json',
  ]);
  const retired = { ...retained[0], path: '/api/v1/session/', validate: () => true };
  assert.throws(() => checkExamples([...operations, retired]), /Missing required cases/);
});
