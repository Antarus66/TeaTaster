import {
  entry,
  layers,
  owner,
  production,
  schema,
  validators,
  screens,
  shellDependencies,
  source,
} from '#verification/architecture/policy.mjs';
import { generatedImport } from '#verification/architecture/graph/generated.mjs';
import { references, resolver } from '#verification/architecture/graph/resolve.mjs';

const pure = (file) =>
  /^src\/(?:features\/[^/]+|shared)\/(?:models|types|constants|utils)\//.test(file) ||
  file === 'src/shared/i18n/format.ts';

export function boundary(file, target, node) {
  if (!production(file)) return;

  if (target === schema || target === validators) return generatedImport(file, target, node);

  if (!production(target)) return 'remove dependencies on fixtures, tests, or tooling';

  if (pure(file) && (!pure(target) || /\.[jt]sx$|\.css$/.test(target))) {
    return 'keep models pure';
  }

  const from = owner(file);
  const to = owner(target);
  const [layer] = from.split('/');

  if (screens.includes(target.slice(4))) {
    return layer === 'pages' && !file.startsWith('src/pages/_')
      ? undefined
      : 'load screen entries from their route';
  }

  if (from === to) return;

  const [targetLayer, feature] = to.split('/');
  const composition =
    from === 'features/shell' && targetLayer === 'features' && shellDependencies.includes(feature);

  if (!composition && !layers[layer]?.includes(targetLayer)) {
    return 'move composition to the page or an approved features/shell dependency';
  }

  if (!entry(target)) return 'use the public API of ' + to;
}

export function graph(files, report, resolveTarget = resolver()) {
  const graph = new Map();

  for (const [file, sourceFile] of files) {
    const edges = new Set();
    graph.set(file, edges);
    const effect = (name, line) => {
      if (production(file) && pure(file)) {
        report('EDGE', file, line, 'move ' + name + ' out of pure logic');
      }
    };
    references(
      sourceFile,
      (spec, line, node) => {
        if (!spec) {
          report('IMPORT', file, line, 'use literal module paths');
          return;
        }

        const relative =
          /^[./]/.test(spec) || spec.split('/').some((part) => part === '..' || part === '.');

        if (relative) {
          report('IMPORT', file, line, 'replace ' + spec + ' with an absolute project alias');
        }

        const target = resolveTarget(file, spec);

        if (target === undefined) {
          if (/^(?:react(?:-dom)?|next|@mui|react-i18next)(?:\/|$)/.test(spec)) effect(spec, line);

          return;
        }

        if (!target || target.startsWith('../') || (source.test(target) && !files.has(target))) {
          report('IMPORT', file, line, 'resolve missing or unscanned target ' + spec);
          return;
        }

        const tokenScript =
          file === 'src/design-system/tokens/generate.mjs' && spec.startsWith('#tokens/');
        const cssAsset = file.endsWith('.css') && spec.startsWith('~@/');

        if (
          !relative &&
          target.startsWith('src/') &&
          !spec.startsWith('@/') &&
          !tokenScript &&
          !cssAsset
        ) {
          report('IMPORT', file, line, 'use @/ for ' + target);
        }

        if (!source.test(target)) return;

        edges.add(target);
        const error = boundary(file, target, node);

        if (error) report('EDGE', file, line, target + ' — ' + error);
      },
      effect,
    );
  }

  return graph;
}

export function cycles(graph, report) {
  const done = new Set();
  const active = [];

  function visit(file) {
    if (done.has(file) || !production(file)) return;

    const start = active.indexOf(file);

    if (start >= 0) {
      report(
        'CYCLE',
        file,
        1,
        [...active.slice(start), file].join(' -> ') + ' — extract a contract',
      );
      return;
    }

    active.push(file);

    for (const target of graph.get(file) ?? []) {
      visit(target);
    }

    active.pop();
    done.add(file);
  }

  for (const file of graph.keys()) {
    visit(file);
  }
}
