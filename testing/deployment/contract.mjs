// Run from frontend/ after strict live verification. Keep response details off Actions.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { candidate } from '../../frontend/verification/api/candidate.mjs';
import { checkEvidence } from '../../frontend/verification/api/coverage.mjs';
import { checkRetired } from '../../frontend/verification/api/live/retired.mjs';

const env = process.env;
const report = JSON.parse(readFileSync('test-results/api-contract.json', 'utf8'));
const current = candidate();
assert.equal(current.revision, env.GITHUB_SHA);
for (const [key, value] of Object.entries(current)) {
  assert.equal(report[key], value, 'Contract candidate changed');
}
assert.equal(report.unit, 'passed');
assert.match(env.GITHUB_RUN_ID, /^[1-9][0-9]*$/);
assert.match(env.GITHUB_RUN_ATTEMPT, /^[1-9][0-9]*$/);
const age = Date.now() - Date.parse(report.checkedAt);
assert.ok(age >= 0 && age < 30 * 60_000, 'Stale contract report');
checkEvidence(report.results, report.mode);
checkRetired(report.retired);

const receipt = {
  ...current,
  checkedAt: new Date(report.checkedAt).toISOString(),
  run: env.GITHUB_RUN_ID,
  attempt: env.GITHUB_RUN_ATTEMPT,
  strict: true,
  cases: report.results.length,
  retired: report.retired.length,
};
writeFileSync(join(env.RUNNER_TEMP, 'contract.json'), JSON.stringify(receipt), {
  flag: 'wx',
  mode: 0o600,
});
