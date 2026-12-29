import ts from 'typescript';
import { basename, dirname } from 'node:path';

import { exceptions, limits, production } from '#verification/architecture/policy.mjs';

export const line = (ast, node) => ast.getLineAndCharacterOfPosition(node.getStart(ast)).line + 1;

function visualNames(ast) {
  const names = [];

  for (const node of ast.statements) {
    if (ts.isExportAssignment(node)) {
      const target = ts.isCallExpression(node.expression)
        ? node.expression.arguments[0]
        : node.expression;
      names.push(target?.name?.text ?? target?.text ?? '<anonymous>');
    }

    if (!node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) continue;

    if (ts.isFunctionDeclaration(node) || ts.isClassDeclaration(node)) {
      names.push(node.name?.text ?? '<anonymous>');
    }

    if (ts.isVariableStatement(node)) {
      for (const d of node.declarationList.declarations) {
        if (
          d.initializer &&
          (ts.isFunctionLike(d.initializer) || ts.isCallExpression(d.initializer))
        ) {
          names.push(d.name.text);
        }
      }
    }
  }

  return [...new Set(names.filter((name) => /^(?:[A-Z]|<)/.test(name)))];
}

export function measure(file, size, report, allowed = exceptions) {
  const bound = allowed[file];

  if (
    bound &&
    (!bound.reason || !bound.review || !Number.isInteger(bound.max) || size <= limits.max)
  ) {
    report('COMPONENT', file, 1, 'remove stale or incomplete size exception');
  }

  if (size > limits.component) {
    report(
      'COMPONENT',
      file,
      1,
      size + ' lines, extract a responsibility',
      size <= (bound?.max ?? limits.max),
    );
  }
}

// These modules supply context or a portal slot. They have no independent display.
const providers = new Set([
  'src/design-system/profile/header.tsx',
  'src/design-system/theme/theme.tsx',
  'src/design-system/theme/DocumentTheme.tsx',
]);

// Stories can exercise the component through its public API or a real composition.
function reaches(graph, start, target, visited = new Set()) {
  if (start === target) return true;

  if (visited.has(start)) return false;

  visited.add(start);
  return [...(graph.get(start) ?? [])].some((file) => reaches(graph, file, target, visited));
}

export function components(files, report, edges) {
  const primary = new Map();
  const flat = new Map();
  const paths = [...files.keys()];
  const hasCompanion = (file, dir) =>
    paths.some((other) => other !== file && other.startsWith(dir + '/'));

  for (const [file, { text, ast }] of files) {
    if (!ast || !production(file)) continue;

    function visit(node) {
      if (ts.isFunctionLike(node) && node.body) {
        const start = line(ast, node);
        const size = ast.getLineAndCharacterOfPosition(node.getEnd()).line + 2 - start;

        if (size > limits.fn) {
          report('FUNCTION', file, start, size + ' lines > 50, review responsibilities', true);
        }
      }

      ts.forEachChild(node, visit);
    }

    visit(ast);

    if (file.startsWith('src/pages/') || providers.has(file)) continue;

    const visualRole = file.startsWith('src/design-system/')
      ? /\/(?:elements|molecules|organisms|templates)\//.test(file) ||
        (file.startsWith('src/design-system/wheels/') && /\.[jt]sx$/.test(file))
      : /^src\/(?:features\/[^/]+|shared)\/components\//.test(file);

    if (!visualRole && !/\.[jt]sx$/.test(file)) continue;

    for (const name of visualNames(ast)) {
      const dir = dirname(file);

      if (!visualRole || basename(file).split('.')[0] !== name) {
        report('LOCATION', file, 1, 'place ' + name + '.tsx in a visual role');
      } else if (basename(dir) === name) {
        if (!hasCompanion(file, dir)) {
          report('LOCATION', file, 1, 'move the single-file component to ' + dirname(dir));
        }

        primary.set(dir, { name, file });
      } else {
        flat.set(file, name);
      }

      measure(file, text.replace(/\n$/, '').split('\n').length, report);
    }
  }

  const names = new Set([...flat.values(), ...Array.from(primary.values(), (unit) => unit.name)]);

  for (const file of flat.keys()) {
    const owner = primary.get(dirname(file));

    if (owner && !edges?.get(owner.file)?.has(file)) {
      report('LOCATION', file, 1, 'move the independent view outside ' + dirname(file));
    }
  }

  for (const file of files.keys()) {
    const companion = basename(file).match(/^([A-Z]\w*)\.(test|stories|module|types)\./);

    if (!companion) continue;

    if (!file.startsWith('src/') && !names.has(companion[1])) continue;

    const owner = primary.get(dirname(file));

    if (owner?.name !== companion[1]) {
      report(
        'LOCATION',
        file,
        1,
        'colocate with ' + companion[1] + ' or use grouped coverage outside src',
      );
    } else if (edges) {
      const covered = ['test', 'stories'].includes(companion[2])
        ? reaches(edges, file, owner.file)
        : reaches(edges, owner.file, file);

      if (!covered) report('LOCATION', file, 1, 'connect this companion to ' + owner.file);
    }
  }

  for (const key of Object.keys(exceptions)) {
    if (!files.has(key)) report('COMPONENT', key, 1, 'remove stale exception');
  }
}
