import assert from 'node:assert/strict';

import { key } from '#verification/openapi/inventory.mjs';
import { examples } from '#verification/openapi/cases/examples.mjs';
import { vendorMedia } from '#verification/openapi/cases/vendor.mjs';

function rejectionField({ instancePath, params }) {
  const field = params.missingProperty ?? params.additionalProperty;

  if (field === undefined) return instancePath;

  return instancePath + '/' + field.replaceAll('~', '~0').replaceAll('/', '~1');
}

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
      assert.ok(!('valid' in sample || 'invalid' in sample), 'Body on empty response ' + id);
    } else {
      assert.ok(sample.valid.length && sample.invalid.length, 'Missing controls for ' + id);
      assert.equal(typeof row.validate, 'function', 'Missing validator ' + id);

      for (const valid of sample.valid) {
        if (row.media === 'application/problem+json') {
          assert.equal(valid.status, Number(row.status), 'Wrong problem status ' + id);
        }

        const before = structuredClone(valid);
        assert.equal(row.validate(valid), true, 'Valid response rejected ' + id);
        assert.equal(row.validate.errors, null, id);
        assert.deepEqual(valid, before, 'Mutated response ' + id);
      }

      if (sample.invalidPaths || row.path.startsWith('/api/v2/')) {
        assert.equal(
          sample.invalidPaths?.length,
          sample.invalid.length,
          'Missing rejection fields ' + id,
        );
      }

      for (const [index, invalid] of sample.invalid.entries()) {
        const before = structuredClone(invalid);
        assert.equal(row.validate(invalid), false, 'Invalid response accepted ' + id);
        assert.ok(row.validate.errors?.length, id);

        if (sample.invalidPaths) {
          // Ajv reports failures from every branch of a rejected oneOf. The
          // matching variant need not precede the unrelated control variants.
          const errors = row.validate.errors;
          const variants =
            row.media === vendorMedia && errors.some((error) => error.keyword === 'oneOf');
          const fields = variants ? errors.map(rejectionField) : [rejectionField(errors[0])];
          assert.ok(fields.includes(sample.invalidPaths[index]), 'Wrong rejection field ' + id);
        }

        if (invalid?.detail === 1) {
          assert.equal(row.validate.errors[0].instancePath, '/detail', id);
        }

        assert.deepEqual(invalid, before, 'Mutated response ' + id);
      }

      if (
        row.method === 'POST' &&
        ['/api/v1/tastings/', '/api/v2/tastings/'].includes(row.path) &&
        ['200', '201'].includes(row.status)
      ) {
        const [body] = sample.valid;
        const negotiated = row.media === vendorMedia;
        const receipt = negotiated ? body.data : body;
        const wrong = { ...receipt, id: String(receipt.id) };
        assert.equal(
          row.validate(negotiated ? { ...body, data: wrong } : wrong),
          false,
          'Wrong ID accepted ' + id,
        );
        assert.equal(row.validate.errors[0].instancePath, negotiated ? '/data/id' : '/id', id);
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
