// Executed inside the disposable frontend copy, after pair generation.
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';

import { fetchSchema, review } from '#verification/openapi/document.mjs';
import { inventory } from '#verification/openapi/inventory.mjs';
import { operations } from './src/shared/http/validation/validators.mjs';

const source = '/api/v2/tastings/{id}/';
const alternate = '/api/v2/corrections/{id}/';
const media = 'application/vnd.tea-taster+json';
const schema = review(await fetchSchema(process.env.TEA_SCHEMA_PORT));
const target = schema.paths[alternate].patch;
assert.equal(target['x-tea-operation'], 'v2_correct_tasting');
assert.notEqual(target.operationId, target['x-tea-operation']);
const matches = operations.filter(
  (row) => row.operation === 'v2_correct_tasting' && row.status === '200' && row.media === media,
);
assert.deepEqual(matches.map((row) => row.path).sort(), [alternate, source]);
assert.equal(matches[0].validate, matches[1].validate);
assert.equal(matches[0].validate({ data: {} }), false);
assert.ok(readFileSync('src/shared/types/schema.ts', 'utf8').includes(alternate));

for (const key of ['parameters', 'requestBody', 'responses']) {
  const mismatch = structuredClone(schema);
  delete mismatch.paths[alternate].patch[key];
  assert.throws(() => inventory(mismatch), /Unmatched operation alias/);
}

console.log('Verified both correction templates and rejected incompatible aliases.');
