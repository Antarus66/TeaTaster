import { execFileSync } from 'node:child_process';

import { artifacts, read } from '#verification/architecture/continuity/artifacts.mjs';
import {
  compare,
  journeys,
  unitCases,
  unitResults,
} from '#verification/architecture/continuity/identities.mjs';

const expected = read(
  new URL(import.meta.resolve('#verification/architecture/continuity/expected.json')),
);

function check(group, items) {
  compare(expected[group], items);
  console.log('COVERAGE', group, items.length, 'including', expected[group].length, 'required');
}

function list(command, ...args) {
  return JSON.parse(
    execFileSync('node_modules/.bin/' + command, args, { encoding: 'utf8', maxBuffer: 10_000_000 }),
  );
}

function browserIds(...options) {
  const report = list('playwright', 'test', '--list', '--reporter=json', ...options);
  return journeys(report, 'browser').map((test) => test.id);
}

function checkShard(shard, results) {
  const shards = ['--shard=1/2', '--shard=2/2'];

  if (!shards.includes(shard)) throw Error('Unknown browser shard');

  const all = browserIds();
  const groups = shards.map((option) => browserIds(option));
  const selected = groups[shards.indexOf(shard)];

  // Account for every discovered test, including repeated titles and new cases.
  check('browser', all);
  compare(all, groups.flat());
  compare(groups.flat(), all);
  compare(selected, results);
  compare(
    results.map((test) => test.id),
    selected,
  );
  console.log('COVERAGE', shard, results.length, 'passed of', all.length);
}

if (process.argv.includes('--browser')) {
  const results = journeys(read('test-results/browser.json'), 'browser');
  const shard = process.argv.find((arg) => arg.startsWith('--shard='));

  if (shard) checkShard(shard, results);
  else check('browser', results);
} else {
  for (const [key, items] of Object.entries(artifacts())) {
    check(key, items);
  }

  check(
    'unit',
    unitCases(list('vitest', 'list', 'tests', 'src', '--environment', 'jsdom', '--json')),
  );
  check('unit', unitResults(read('test-results/unit.json')));

  for (const root of ['.storybook', 'verification']) {
    check(root, journeys(read(root + '/test-results/' + root + '.json'), root));
  }

  check('browser', browserIds());
}
