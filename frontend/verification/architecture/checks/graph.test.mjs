import { expect, test } from 'vitest';
import ts from 'typescript';

import { boundary, cycles, graph } from '../graph/check.mjs';
import { resolver } from '../graph/resolve.mjs';
import { compare } from '../continuity/identities.mjs';

const page = 'src/pages/index.tsx';
const api = 'src/features/history/index.ts';
const privateFile = 'src/features/history/models/filter.ts';
const fixture = 'src/features/history/fixtures/demo.ts';

const source = (file, text) => ({
  text,
  ast: file.endsWith('css') ? null : ts.createSourceFile(file, text, 99, true),
});

test('valid public composition and forbidden targets', () => {
  const screen = 'src/features/tasting/components/LiveWorkspace/LiveWorkspace.tsx';
  expect(boundary(page, screen)).toBeUndefined();
  expect(boundary('src/pages/_app.tsx', screen)).toMatch(/route/);
  expect(boundary('src/shell/index.ts', 'src/shell/components/Home/Home.tsx')).toMatch(/route/);
  expect(boundary('src/shell/index.ts', screen)).toMatch(/route/);
  expect(boundary(page, api)).toBeUndefined();
  expect(boundary(api, privateFile)).toBeUndefined();
  expect(boundary(page, privateFile)).toMatch(/public/);
  expect(boundary('src/features/account/index.ts', api)).toBeTruthy();
  expect(boundary(api, fixture)).toBeTruthy();
  expect(boundary(api, 'src/features/history/Thing.stories.tsx')).toBeTruthy();
  expect(boundary(privateFile, 'src/shared/http/index.ts')).toBeTruthy();
  expect(boundary('src/features/history/X.test.ts', privateFile)).toBeUndefined();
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
  expect(messages.filter((m) => m === 'IMPORT')).toHaveLength(2);
  expect(resolver()('verification/architecture/checks/a.ts', '../policy.mjs')).toBe(
    'verification/architecture/policy.mjs',
  );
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
