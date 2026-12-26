import assert from 'node:assert/strict';

import { key } from '#verification/openapi/inventory.mjs';
import { examples } from '#verification/openapi/cases/examples.mjs';

export function checkExamples(operations, cases = examples) {
  const remaining = new Map(operations.map((row) => [key(row), row]));
  assert.equal(remaining.size, operations.length, 'Duplicate validators');
  assert.ok(remaining.size, 'No operations discovered');

  for (const sample of cases) {
    const id = key(sample);
    const row = remaining.get(id);
    assert.ok(row, 'Missing validator or duplicate case ' + id);
    assert.ok(!sample.skip, 'Skipped case ' + id);

    if (sample.media === null) {
      assert.equal(row.validate, null, id);
      assert.ok(row.status === '204', id);
    } else {
      assert.ok(sample.valid.length && sample.invalid.length, 'Missing controls for ' + id);
      assert.equal(typeof row.validate, 'function', 'Missing validator ' + id);

      for (const valid of sample.valid) {
        const before = structuredClone(valid);
        assert.equal(row.validate(valid), true, 'Valid response rejected ' + id);
        assert.equal(row.validate.errors, null, id);
        assert.deepEqual(valid, before, 'Mutated response ' + id);
      }

      for (const invalid of sample.invalid) {
        const before = structuredClone(invalid);
        assert.equal(row.validate(invalid), false, 'Invalid response accepted ' + id);
        assert.ok(row.validate.errors?.length, id);

        if (invalid?.detail === 1) {
          assert.equal(row.validate.errors[0].instancePath, '/detail', id);
        }

        assert.deepEqual(invalid, before, 'Mutated response ' + id);
      }

      if (
        row.method === 'POST' &&
        row.path === '/api/v1/tastings/' &&
        ['200', '201'].includes(row.status)
      ) {
        const [receipt] = sample.valid;
        assert.equal(
          row.validate({ ...receipt, id: String(receipt.id) }),
          false,
          'Wrong ID accepted ' + id,
        );
        assert.equal(row.validate.errors[0].instancePath, '/id', id);
      }
    }

    remaining.delete(id);
  }

  assert.equal(remaining.size, 0, 'Missing required cases ' + [...remaining.keys()].join(', '));
  return cases.length;
}

export function checkClientTests(report) {
  const cases = report.testResults.flatMap((file) => file.assertionResults);
  assert.ok(
    report.success &&
      cases.length === report.numPassedTests &&
      cases.length === report.numTotalTests &&
      cases.every((test) => test.status === 'passed'),
    'Failed or skipped transport tests',
  );
  assert.ok(
    cases.some((test) => test.title === '204 has no data and errors preserve status and detail'),
    'Missing required empty response check',
  );
  return cases.length;
}
