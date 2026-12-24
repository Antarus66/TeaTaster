import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { artifacts, read } from './artifacts.mjs';
import { unitCases, unitResults, journeys, compare } from './identities.mjs';

const expected = read(new URL('./expected.json', import.meta.url));
const moves = Object.fromEntries(
  Object.entries(read(new URL('../migration/moves.json', import.meta.url))).filter(
    ([old]) => !existsSync(old),
  ),
);

function check(group, items) {
  compare(expected[group], items, moves);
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
  for (const [key, items] of Object.entries(artifacts())) check(key, items);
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
