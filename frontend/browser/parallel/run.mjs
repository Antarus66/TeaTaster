import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { compare, journeys } from '#verification/architecture/continuity/identities.mjs';

// These files do not change provider settings, flags or the global wheel catalog.
const independent = new Set([
  'account/language.spec.js',
  'history/privateLists.spec.js',
  'history/share.spec.js',
  'visual/phone.spec.js',
  'visual/print.spec.js',
  'visual/responsive.spec.js',
  'visual/tokens.spec.js',
]);

const playwright = 'node_modules/.bin/playwright';
const [shard, directory, workerCount] = process.argv.slice(2);
const workers = Number(workerCount);

if (!['1/2', '2/2'].includes(shard) || !directory || !Number.isInteger(workers) || workers < 2) {
  throw Error('Expected a local shard, a private output directory and workers');
}

function discover(...args) {
  return JSON.parse(
    execFileSync(playwright, ['test', '--list', '--reporter=json', ...args], {
      encoding: 'utf8',
      maxBuffer: 10_000_000,
      env: { ...process.env, PLAYWRIGHT_JSON_OUTPUT_NAME: '' },
    }),
  );
}

function checkResults(expected, report) {
  const claimed = journeys(report, 'browser');
  compare(
    expected.map((entry) => entry.id),
    claimed,
  );
  compare(
    claimed.map((entry) => entry.id),
    expected.map((entry) => entry.id),
  );
}

const discovery = discover('--shard=' + shard);
const expected = journeys(discovery, 'browser');
const batches = [];

for (const suite of discovery.suites) {
  const parallel = independent.has(suite.file);
  const last = batches.at(-1);

  if (last?.parallel === parallel) last.suites.push(suite);
  else batches.push({ parallel, suites: [suite] });
}

const merged = { ...discovery, suites: [], errors: [] };

for (const [index, batch] of batches.entries()) {
  const path = join(directory, 'batch-' + index);
  mkdirSync(path, { mode: 0o700 });
  const list = join(path, 'tests.txt');
  const output = join(path, 'report.json');
  writeFileSync(list, batch.suites.map((suite) => suite.file).join('\n') + '\n', {
    flag: 'wx',
    mode: 0o600,
  });
  const args = ['--test-list', list];
  const wanted = journeys({ ...discovery, suites: batch.suites }, 'browser');
  const discovered = journeys(discover(...args), 'browser');
  compare(
    wanted.map((item) => item.id),
    discovered.map((item) => item.id),
  );
  compare(
    discovered.map((item) => item.id),
    wanted.map((item) => item.id),
  );

  const result = spawnSync(
    playwright,
    [
      'test',
      ...args,
      ...(batch.parallel ? ['--fully-parallel'] : []),
      '--workers',
      String(batch.parallel ? workers : 1),
      '--output',
      join(path, 'artifacts'),
      '--reporter=list,json',
    ],
    {
      stdio: 'inherit',
      env: {
        ...process.env,
        PLAYWRIGHT_JSON_OUTPUT_NAME: output,
        TEA_ISOLATE_BROWSER_ACCOUNTS: batch.parallel ? '1' : '',
      },
    },
  );

  if (result.status !== 0) throw Error('Browser batch failed');

  const report = JSON.parse(readFileSync(output, 'utf8'));
  checkResults(wanted, report);
  merged.suites.push(...report.suites);
}

checkResults(expected, merged);
writeFileSync('test-results/browser.json', JSON.stringify(merged), {
  flag: 'wx',
  mode: 0o600,
});
