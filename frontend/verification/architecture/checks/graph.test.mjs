import { expect, test } from 'vitest';
import ts from 'typescript';

import { boundary, cycles, graph } from '#verification/architecture/graph/check.mjs';
import { resolver } from '#verification/architecture/graph/resolve.mjs';
import { compare } from '#verification/architecture/continuity/identities.mjs';

const page = 'src/pages/index.tsx';
const api = 'src/features/history/index.ts';
const privateFile = 'src/features/history/models/filter.ts';
const fixture = 'src/features/history/fixtures/demo.ts';
const shell = 'src/features/shell/index.ts';
const home = 'src/features/shell/components/Home/Home.tsx';

const source = (file, text) => ({
  text,
  ast: file.endsWith('css') ? null : ts.createSourceFile(file, text, 99, true),
});

test('valid public composition and forbidden targets', () => {
  const screen = 'src/features/tasting/components/LiveWorkspace/LiveWorkspace.tsx';
  expect(boundary(page, screen)).toBeUndefined();
  expect(boundary('src/pages/_app.tsx', screen)).toMatch(/route/);
  expect(boundary(page, home)).toBeUndefined();
  expect(boundary(shell, home)).toMatch(/route/);
  expect(boundary(shell, screen)).toMatch(/route/);
  expect(boundary(page, api)).toBeUndefined();
  expect(boundary(api, privateFile)).toBeUndefined();
  expect(boundary(page, privateFile)).toMatch(/public/);
  expect(boundary('src/features/account/index.ts', api)).toBeTruthy();
  expect(boundary(api, fixture)).toBeTruthy();
  expect(boundary(api, 'src/features/history/Thing.stories.tsx')).toBeTruthy();
  expect(boundary(privateFile, 'src/shared/http/index.ts')).toBeTruthy();
  expect(boundary('src/features/history/X.test.ts', privateFile)).toBeUndefined();
});

test('only the shell composes the approved feature APIs', () => {
  expect(boundary(page, shell)).toBeUndefined();

  for (const name of ['account', 'history', 'sharing', 'tasting']) {
    const feature = 'src/features/' + name + '/index.ts';
    expect(boundary(home, feature)).toBeUndefined();
    expect(boundary(feature, shell)).toBeTruthy();
  }

  expect(boundary(shell, privateFile)).toMatch(/public/);
  expect(boundary(shell, 'src/features/review/index.ts')).toBeTruthy();
  expect(boundary('src/shared/hooks/index.ts', shell)).toBeTruthy();
});

test('shared roles expose contracts and separate pure model APIs', () => {
  const wheel = 'src/shared/models/wheel/index.ts';
  const geometry = 'src/shared/models/profile/geometry/index.ts';
  const profile = 'src/shared/types/profile.ts';
  expect(boundary(geometry, wheel)).toBeUndefined();
  expect(boundary(privateFile, profile)).toBeUndefined();
  expect(boundary('src/design-system/index.ts', wheel)).toBeUndefined();
  expect(boundary(wheel, geometry)).toMatch(/public/);
  expect(boundary(api, geometry)).toMatch(/public/);
  expect(boundary(geometry, 'src/shared/i18n/format.ts')).toBeUndefined();
  expect(boundary(geometry, 'src/shared/i18n/index.ts')).toBeTruthy();
  expect(boundary(profile, 'src/shared/http/index.ts')).toBeTruthy();
  expect(boundary(wheel, 'src/shared/hooks/index.ts')).toBeTruthy();
  expect(boundary(wheel, api)).toBeTruthy();
});

test('visits re-exports, type references, lazy imports, requires and CSS', () => {
  const messages = [];
  const files = new Map([
    [
      page,
      source(
        page,
        "export * from './hidden'; import type {X} from './hidden'; type Y=import('./hidden').Y; import('./hidden'); require('./hidden'); import(dynamic); import './absent';",
      ),
    ],
    [
      privateFile,
      source(privateFile, "import React from 'react'; fetch('/');localStorage.clear()"),
    ],
    [
      'src/styles/a.css',
      source(
        'a.css',
        "@import './hidden'; @import url('./hidden'); .a{composes: a from './hidden';}",
      ),
    ],
  ]);
  graph(
    files,
    (rule) => messages.push(rule),
    (_, name) => (name === './hidden' ? privateFile : name === 'react' ? undefined : null),
  );
  expect(messages.filter((m) => m === 'EDGE')).toHaveLength(11);
  // Nine relative paths, one missing target and one computed import.
  expect(messages.filter((m) => m === 'IMPORT')).toHaveLength(11);
  expect(resolver()('verification/architecture/checks/a.ts', '../policy.mjs')).toBe(
    'verification/architecture/policy.mjs',
  );
});

test('a gradient angle is not an import alongside CSS module dependencies', () => {
  const paths = [];
  graph(
    new Map([
      [
        'src/styles/fan.css',
        source(
          'fan.css',
          ".fan{mask-image:conic-gradient(from -96deg at 50% 54.2%,red,blue);background:url('paper.png');composes: base from 'brush.css';}",
        ),
      ],
    ]),
    () => {},
    (_, name) => {
      paths.push(name);
      return undefined;
    },
  );
  expect(paths).toEqual(['./paper.png', './brush.css']);
});

test('aliases work internally but cannot bypass a feature boundary', () => {
  const messages = [];
  graph(
    new Map([
      [
        page,
        source(page, "import '@/features/history'; import '@/features/history/models/filters';"),
      ],
      [api, source(api, "export * from '@/features/history/models/filters';")],
      [privateFile, source(privateFile, '')],
    ]),
    (rule) => messages.push(rule),
    (_, name) => (name.endsWith('filters') ? privateFile : api),
  );
  expect(messages).toEqual(['EDGE']);
});

test('the source root, tooling and CSS aliases resolve to real paths', () => {
  const resolveModule = resolver();
  expect(resolveModule(page, '@/features/shell/components/Home/Home')).toBe(home);
  expect(resolveModule(page, '@stories/review/springMist')).toBe('stories/review/springMist.ts');
  expect(resolveModule(page, '#browser/shared/login.js')).toBe('browser/shared/login.js');
  expect(resolveModule(page, '~@public/paper-fibre.png')).toBe('public/paper-fibre.png');
  expect(resolveModule(page, '~@/design-system/assets/paper/hills.svg')).toBe(
    'src/design-system/assets/paper/hills.svg',
  );
  expect(resolveModule(page, '#verification/missing.mjs')).toBeNull();
});

test('relative imports fail even when the target is otherwise allowed', () => {
  const messages = [];
  const css = 'src/styles/a.css';
  graph(
    new Map([
      [api, source(api, "import './models/filter';")],
      [privateFile, source(privateFile, '')],
      [css, source(css, '.a { background: url(tile.svg); }')],
    ]),
    (rule, file) => messages.push([rule, file]),
    (file) => (file === api ? privateFile : 'src/styles/tile.svg'),
  );
  expect(messages).toEqual([
    ['IMPORT', api],
    ['IMPORT', css],
  ]);
});

test('cycle names the full chain', () => {
  const issues = [];
  cycles(
    new Map([
      [api, [privateFile]],
      [privateFile, [api]],
    ]),
    (...args) => issues.push(args),
  );
  expect(issues[0][3]).toContain([api, privateFile, api].join(' -> '));
});

test('preserves test names and results at their registered paths', () => {
  const names = ['a | case'];
  compare(names, ['a | case']);
  expect(() => compare(names, ['b | case'])).toThrow('a | case');
  expect(() => compare(names, ['a | different'])).toThrow('a | case');
  expect(() => compare(names, [{ id: 'a | case', passed: false }])).toThrow('skipped');
  expect(() => compare([...names, ...names], names)).toThrow('missing');
});

test('alias and relative source imports resolve to the same module', () => {
  const resolveModule = resolver();
  const file = 'src/features/history/index.ts';
  const alias = resolveModule(file, '@/shared/http');
  expect(alias).toBe('src/shared/http/index.ts');
  expect(resolveModule(file, '../../shared/http')).toBe(alias);
});

test('restricts generated modules by resolved target, importer, syntax and forwarding', () => {
  const schema = 'src/shared/types/schema.ts';
  const validators = 'src/shared/http/validation/validators.mjs';
  const dispatcher = 'src/shared/http/validation/dispatch.ts';
  const alias = 'src/features/history/types/api.ts';
  const typed = "import type { paths as P } from '@/shared/types/schema';";
  const runtime = "import { operations } from '@/shared/http/validation/validators.mjs';";

  function inspect(file, text, target = schema) {
    const issues = [];
    const files = new Map([
      [file, source(file, text)],
      [target, source(target, '')],
    ]);
    const edges = graph(
      files,
      (...args) => issues.push(args),
      () => target,
    );
    expect(edges.get(file)).toContain(target);
    return issues;
  }

  expect(inspect(alias, typed + "export type T=P['/api/v2/session/']['get'];")).toEqual([]);
  expect(inspect(alias, "import { type components } from '@/shared/types/schema'")).toEqual([]);
  expect(
    inspect(
      dispatcher,
      runtime + 'const routes: Operation[] = operations; routes.find(Boolean)',
      validators,
    ),
  ).toEqual([]);

  for (const file of [
    page,
    'src/features/history/components/View.tsx',
    'src/features/history/services/read.ts',
    'src/shared/models/wheel/index.ts',
    'src/shared/types/tea.ts',
    'src/design-system/index.ts',
  ]) {
    expect(inspect(file, typed)[0][3]).toContain('/types/');
  }

  for (const text of [
    typed.replace('import type', 'import'),
    typed + 'export type { P as All };',
    typed + 'export type All = P;',
    "export * from '@/shared/types/schema';",
    "export type { paths } from '@/shared/types/schema';",
    "type T = import('@/shared/types/schema').paths;",
    "import('@/shared/types/schema');",
    "require('@/shared/types/schema');",
    "import type * as raw from '@/shared/types/schema';",
    typed.replace('types/', 'types/../types/'),
    typed.replace('schema', 'schema?raw'),
  ]) {
    expect(inspect(alias, text).length, text).toBeGreaterThan(0);
  }

  for (const file of [alias, 'src/shared/http/client.ts', 'src/shared/http/index.ts', page]) {
    expect(inspect(file, runtime, validators)[0][3]).toContain('private');
  }

  for (const text of [
    "export * from '@/shared/http/validation/validators.mjs';",
    runtime + 'export {operations};',
    runtime + 'export const table=operations;',
    runtime + 'const table=operations; export {table};',
    "import('@/shared/http/validation/validators.mjs');",
  ]) {
    expect(inspect(dispatcher, text, validators)[0][3]).toContain('private');
  }
});
