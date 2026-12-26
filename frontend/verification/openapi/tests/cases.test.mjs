import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

import { checkExamples, checkClientTests } from '#verification/openapi/cases/check.mjs';
import { examples } from '#verification/openapi/cases/examples.mjs';
import { files } from '#verification/openapi/pair.mjs';

const { operations } = createRequire(import.meta.url)(resolve(files.validators));

test('independent example coverage detects broken, omitted and skipped controls', () => {
  assert.equal(checkExamples(operations), operations.length);
  const receipt = operations.find(
    (row) => row.path === '/api/v1/tastings/' && row.status === '201',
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
  const wheel = operations.find((row) => row.path === '/api/v1/wheels/current/');
  assert.equal(
    wheel.validate({ id: 1, published: '2026-01-01T10:00:00Z', revision: 2, root: 7 }),
    false,
  );
});
