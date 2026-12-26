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

if (process.argv.includes('--browser')) {
  check('browser', journeys(read('test-results/browser.json'), 'browser'));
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

  check(
    'browser',
    journeys(list('playwright', 'test', '--list', '--reporter=json'), 'browser').map((t) => t.id),
  );
}
