import { expect, test } from 'vitest';
import ts from 'typescript';
import { ESLint } from 'eslint';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

import { checkOwner, inventory } from '#verification/architecture/inventory.mjs';
import { markup } from '#verification/architecture/markup.mjs';
import { components, measure } from '#verification/architecture/components.mjs';
import { features, roots } from '#verification/architecture/policy.mjs';

function inspect(data) {
  const issues = [];
  const files = new Map(
    Object.entries(data).map(([file, text]) => [
      file,
      { text, ast: ts.createSourceFile(file, text, 99, true) },
    ]),
  );
  markup(files, (...issue) => issues.push(issue));
  components(files, (...issue) => issues.push(issue));
  return issues;
}

const dir = 'src/features/history/components/HistoryFilters/';
const file = dir + 'HistoryFilters.tsx';

test('one wrapped or default primary, private helper and dedicated companions', () => {
  const valid = {
    [file]: 'function Field(){} export default function HistoryFilters(){}',
    [dir + 'HistoryFilters.test.jsx']: '',
    [dir + 'HistoryFilters.module.css']: '',
    [dir + 'HistoryFilters.stories.tsx']: '',
    'stories/Pages.stories.tsx': '',
  };
  expect(inspect(valid)).toEqual([]);
  expect(inspect({ ...valid, 'tests/HistoryFilters.test.jsx': '' })).toHaveLength(1);
  expect(inspect({ ...valid, [file]: 'export const HistoryFilters=memo(()=>null)' })).toEqual([]);
  expect(inspect({ [file]: 'export default memo(function Other(){})' })).toHaveLength(1);
  expect(
    inspect({
      ...valid,
      [dir + 'Orphan.test.tsx']: '',
      [dir + 'Other.module.css']: '',
      [dir + 'Second.tsx']: 'export function Second(){}',
    }),
  ).toHaveLength(3);
});

test('single-file views share a parent until they acquire a companion', () => {
  const parent = 'src/features/history/components/';
  const flat = {
    [parent + 'HistoryFilters.tsx']: 'export default function HistoryFilters(){}',
    [parent + 'Timeline.tsx']: 'export const Timeline=memo(()=>null)',
    'stories/History.stories.tsx': '',
  };
  expect(inspect(flat)).toEqual([]);
  expect(inspect({ ...flat, [parent + 'Timeline.test.tsx']: '' })).toHaveLength(1);
  expect(inspect({ [file]: 'export const HistoryFilters=memo(()=>null)' })).toHaveLength(1);
  const design = 'src/design-system/elements/actions/';
  expect(inspect({ [design + 'Button.tsx']: 'export function Button(){}' })).toEqual([]);
  expect(inspect({ [design + 'Button/Button.tsx']: 'export function Button(){}' })).toHaveLength(1);
});

test('locations and roles', () => {
  const issues = [];
  const report = (...item) => issues.push(item);
  checkOwner('src/features/history/components', [], report);
  checkOwner('src/features/history', ['index.ts'], report);
  expect(issues).toEqual([]);
  checkOwner('src/features/unknown', ['index.ts'], report);
  checkOwner('src/features/history/overflow', [], report);
  checkOwner('src/pages', ['View.stories.tsx'], report);
  checkOwner('src/bad', [], report);
  expect(issues).toHaveLength(4);
});

test('shell belongs to features and shared code has a role or infrastructure owner', () => {
  const issues = [];
  const report = (...item) => issues.push(item);
  checkOwner('src/features/shell', ['index.ts'], report);
  checkOwner('src/features/shell/components', ['Header.tsx'], report);
  checkOwner('src/shared/models', [], report);
  checkOwner('src/shared/models/wheel', ['index.ts', 'layout.ts'], report);
  checkOwner('src/shared/types', ['tea.ts'], report);

  for (const role of ['hooks', 'http', 'i18n', 'utils', 'constants']) {
    checkOwner('src/shared/' + role, ['index.ts'], report);
  }

  expect(issues).toEqual([]);

  for (const folder of [
    'src/shell',
    'src/domain',
    'src/shared',
    'src/shared/wheel',
    'src/shared/models',
    'src/shared/models/wheel',
    'src/features/shell/navigation',
  ]) {
    checkOwner(folder, ['loose.ts'], report);
    expect(issues.pop()).toMatchObject({ 0: 'OWNER', 1: folder });
  }
});

test('feature providers with UI belong in components alongside other views', () => {
  const provider = 'export function Drafts() {return <dialog/>}';
  const tasting = 'src/features/tasting/';
  expect(inspect({ [tasting + 'components/Drafts.tsx']: provider })).toEqual([]);
  expect(inspect({ [tasting + 'hooks/Drafts.tsx']: provider })).toHaveLength(1);
  expect(inspect({ [tasting + 'hooks/elements/Drafts.tsx']: provider })).toHaveLength(1);
});

test('physical line boundaries and scoped size exception', () => {
  const issues = [];
  const report = (...item) => issues.push(item);

  for (const size of [200, 201, 300, 301]) {
    measure(file, size, report);
  }

  expect(issues.map((i) => i[4])).toEqual([true, true, false]);
  const exception = {
    [file]: { max: 305, reason: 'one operation', review: 'split when behavior changes' },
  };
  measure(file, 305, report, exception);
  measure(file, 306, report, exception);
  measure('other', 301, report, exception);
  expect(issues.slice(3).map((i) => i[4])).toEqual([true, false, false]);

  for (const size of [50, 51]) {
    expect(inspect({ [file]: 'function helper(){' + '\n'.repeat(size - 1) + '}\n' })).toHaveLength(
      size - 50,
    );
  }
});

test('scan direct files including hidden sources, nested folders and unknown roots', () => {
  const root = mkdtempSync(join(tmpdir(), 'frontend-'));
  try {
    for (const name of roots) {
      mkdirSync(join(root, name));
    }

    const write = (file) => writeFileSync(join(root, file), '');

    for (let i = 0; i < 7; i++) {
      write('tests/' + i + '.ts');
      mkdirSync(join(root, 'tests', String(i)));
    }

    for (const name of ['asset.png', 'README.md', '0/nested.ts']) {
      write('tests/' + name);
    }

    mkdirSync(join(root, 'src/features/history/components/a/b/c/d'), { recursive: true });

    for (const name of features) {
      mkdirSync(join(root, 'src/features', name), { recursive: true });
      write('src/features/' + name + '/index.ts');
    }

    const issues = [];
    const scan = () => inventory((...args) => issues.push(args[0]), root);

    for (const folder of ['src/shared/types', 'src/shared/http/validation']) {
      mkdirSync(join(root, folder), { recursive: true });

      for (let i = 0; i < 7; i++) {
        write(folder + '/' + i + '.ts');
      }
    }

    const schema = 'src/shared/types/schema.ts';
    const validators = 'src/shared/http/validation/validators.mjs';
    write(schema);
    write(validators);
    const files = scan();
    expect(files.has(schema)).toBe(true);
    expect(files.has(validators)).toBe(true);
    expect(issues.splice(0)).toEqual(['WIDTH']);
    write('src/shared/types/anotherSchema.ts');
    write('src/shared/http/validation/anotherValidator.mjs');
    scan();
    expect(issues.splice(0).sort()).toEqual(['FILES', 'FILES', 'WIDTH']);
    write('tests/.extra.css');
    mkdirSync(join(root, 'tests', '7'));
    mkdirSync(join(root, 'src/features/history/components/a/b/c/d/e'));
    mkdirSync(join(root, '.unexpected'));
    mkdirSync(join(root, 'pages'));
    write('src/loose.js');
    scan();
    expect(issues.sort()).toEqual([
      'DEPTH',
      'FILES',
      'FILES',
      'FILES',
      'OWNER',
      'OWNER',
      'OWNER',
      'WIDTH',
      'WIDTH',
    ]);
    rmSync(join(root, 'src'), { recursive: true });
    expect(scan).toThrow();
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('rejects a misplaced view or a story disconnected from the primary component', () => {
  expect(
    inspect({ 'src/features/history/utils/Button.tsx': 'export const Button=memo(()=>null)' }),
  ).toHaveLength(1);
  const story = dir + 'HistoryFilters.stories.tsx';
  const unit = 'export function HistoryFilters() {}';
  const files = new Map([
    [file, { text: unit, ast: ts.createSourceFile(file, unit, 99, true) }],
    [story, { text: '', ast: ts.createSourceFile(story, '', 99, true) }],
  ]);
  const issues = [];
  const edges = new Map([
    [story, ['fixture.tsx']],
    ['fixture.tsx', [file]],
  ]);
  const check = () => components(files, (rule) => issues.push(rule), edges);
  check();
  expect(issues).toEqual([]);
  edges.set('fixture.tsx', [story]);
  check();
  expect(issues).toEqual(['LOCATION']);
});

test('formatting separates guards and loops and keeps each compound statement intact', async () => {
  const format = new ESLint({ fix: true, fixTypes: ['layout'] });
  const expected = `function check(value) {
  const length = value.length;

  if (!length) return 0;

  if (length === 1) return 1;
  else if (length === 2) return 2;

  for (let i = 0; i < length; i++) work(i);

  for (const item of value) work(item);

  for (const key in value) work(key);

  while (pending()) work();

  do {
    work();
  } while (pending());

  return 3;
}
`;
  const compact = expected.replaceAll('\n\n', '\n');

  for (const filePath of ['src/example.ts', 'browser/example.js']) {
    const [result] = await format.lintText(compact, { filePath });
    expect(result.output).toBe(expected);
    const [again] = await format.lintText(expected, { filePath });
    expect(again.output).toBeUndefined();
  }
});

test('JSX references handlers and precomputed lists across components, stories and tests', () => {
  for (const path of [
    'src/features/shell/components/List.tsx',
    'stories/List.stories.tsx',
    'tests/list.test.jsx',
  ]) {
    const check = (code) => inspect({ [path]: code }).map(([rule]) => rule);
    expect(
      check('const rows = items.map(render); const list = <List onClick={select}>{rows}</List>'),
    ).toEqual([]);
    expect(
      check(
        'const list = <List onClick={() => save()}>{items.map(function(item){return item})}</List>',
      ),
    ).toEqual(['CALLBACK', 'CALLBACK']);
    expect(check('const list = <List actions={{ save() {} }} />')).toEqual(['CALLBACK']);
  }
});

test('one advisory per outer JSX block above 100 lines', () => {
  const view = (size) =>
    inspect({
      'stories/List.stories.tsx': 'const list = <><List>' + '\n'.repeat(size - 1) + '</List></>',
    });
  expect(view(100)).toEqual([]);
  expect(view(101)).toEqual([
    ['MARKUP', 'stories/List.stories.tsx', 1, expect.stringContaining('101'), true],
  ]);
});

test('global CSS is reserved for document defaults and shared assets', () => {
  const reset = 'src/styles/globals.css';
  expect(
    inspect({
      [reset]: 'html,body{} button:disabled{}',
      'src/features/shell/components/list.module.css': '.list{}',
    }),
  ).toEqual([]);
  expect(
    inspect({
      [reset]: '@media print {body, .list {}}',
      'src/features/shell/components/list.css': '.list{}',
    }).map(([rule]) => rule),
  ).toEqual(['STYLE', 'STYLE']);
});
