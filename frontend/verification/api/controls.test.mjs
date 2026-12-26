import { test } from 'node:test';
import { strict as assert } from 'node:assert';

import {
  plan,
  checkEvidence,
  checkInventory,
  requireExecution,
} from '#verification/api/coverage.mjs';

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
