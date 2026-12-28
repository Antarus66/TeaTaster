import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';

import {
  features,
  layers,
  limits,
  production,
  roles,
  roots,
  sharedRoles,
  schema,
  source,
  validators,
  subfeatures,
} from '#verification/architecture/policy.mjs';

const ignored = [
  '.next',
  'node_modules',
  'coverage',
  'storybook-static',
  'test-results',
  'out',
  'build',
  'public',
  'playwright-report',
];

const configuration =
  /^(?:next-env\.d\.ts|(?:next|eslint|playwright|vite|vitest)\.config\.[cm]?[jt]s)$/;

export function inventory(report, root = '.') {
  const files = new Map();

  for (const dir of roots) {
    readdirSync(join(root, dir));
  }

  for (const name of features) {
    readdirSync(join(root, 'src/features', name));
  }

  function scan(folder) {
    const names = [];
    const children = [];

    for (const item of readdirSync(join(root, folder), { withFileTypes: true })) {
      const file = join(folder, item.name);

      if (folder === '.' && ignored.includes(file)) continue;

      if (item.isSymbolicLink()) {
        report('OWNER', file, 1, 'unexpected symlink, use a physical source');
        continue;
      }

      if (item.isDirectory()) {
        if (folder === '.' && !roots.includes(file)) {
          report('OWNER', file, 1, 'move application sources into src');
        }

        children.push(file);
        scan(file);
      } else if (source.test(file) && !(folder === '.' && configuration.test(file))) {
        if (folder === '.' || folder === 'src') {
          report('OWNER', file, 1, 'place code under a registered src layer');
        }

        const text = readFileSync(join(root, file), 'utf8');
        const ast = file.endsWith('.css')
          ? null
          : ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
        files.set(file, { text, ast });

        if (file !== schema && file !== validators) names.push(item.name);
      }
    }

    if (folder === '.') return;

    if (names.length > limits.files) {
      report(
        'FILES',
        folder,
        1,
        names.length + ' direct files > 7, split by responsibility: ' + names.sort().join(', '),
      );
    }

    if (children.length > limits.width) {
      report('WIDTH', folder, 1, children.length + ' directories > 7, review grouping', true);
    }

    if (folder.startsWith('src/features/') && folder.split('/').length - 3 > limits.depth) {
      report('DEPTH', folder, 1, 'depth > 5, review nesting', true);
    }

    if (folder.startsWith('src/')) checkOwner(folder, names, report);
  }

  scan('.');

  return files;
}

export function checkOwner(folder, names, report) {
  const [, layer, name, role, child] = folder.split('/');
  const invalid = (message) => report('OWNER', folder, 1, message);

  if (!Object.hasOwn(layers, layer)) invalid('use a registered src layer');

  if (layer === 'pages') {
    for (const file of names) {
      if (!production(folder + '/' + file)) invalid('move ' + file + ' out of pages');
    }
  }

  if (layer === 'shared') {
    if (!name && names.length) invalid('move shared files into a role');

    if (name && !sharedRoles.includes(name)) {
      invalid('choose a shared role from ' + sharedRoles.join(', '));
    }

    if (name === 'models' && !child) {
      if (!role && names.length) invalid('group shared models by subject');

      if (role && !names.includes('index.ts')) invalid('expose the shared model through index.ts');
    }
  }

  if (layer !== 'features') return;

  if (!name) {
    if (names.length) invalid('use a feature folder');

    return;
  }

  if (!features.includes(name)) invalid('register feature ' + name);

  if (!role) {
    if (!names.includes('index.ts') || names.length !== 1) {
      invalid('expose only index.ts at the feature root');
    }
  } else if (!roles.includes(role) && !subfeatures.includes(name + '/' + role)) {
    invalid('choose a feature role from ' + roles.join(', '));
  }
}
