import { entry, layers, owner, production, source } from '../policy.mjs';
import { resolver, references } from './resolve.mjs';

const pure = (file) => file.startsWith('src/domain/') || file.includes('/models/');
const view = (file) => /\.[jt]sx$|\.css$|\/(?:components|hooks|services|http|storage)\//.test(file);

export function boundary(file, target) {
  if (!production(file)) return;
  if (!production(target)) return 'remove dependencies on fixtures, tests, tooling or legacy code';
  if (pure(file) && view(target)) return 'keep models pure';
  const from = owner(file),
    to = owner(target);
  if (from === to) return;
  const [layer] = from.split('/');
  if (!layers[layer]?.includes(to.split('/')[0])) return 'move composition to the shell';
  if (!entry(target)) return 'use the public API of ' + to;
}

export function graph(files, report, resolveTarget = resolver()) {
  const graph = new Map();
  for (const [file, sourceFile] of files) {
    const edges = new Set();
    graph.set(file, edges);
    const effect = (name, line) => {
      if (production(file) && pure(file))
        report('EDGE', file, line, 'move ' + name + ' out of pure logic');
    };
    references(
      sourceFile,
      (spec, line) => {
        if (!spec) {
          report('IMPORT', file, line, 'use literal module paths');
          return;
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
        if (!source.test(target)) return;
        edges.add(target);
        const error = boundary(file, target);
        if (error) report('EDGE', file, line, target + ' — ' + error);
      },
      effect,
    );
  }
  return graph;
}

export function cycles(graph, report, include = production) {
  const done = new Set(),
    active = [];
  function visit(file) {
    if (done.has(file) || !include(file)) return;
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
    for (const target of graph.get(file) ?? []) visit(target);
    active.pop();
    done.add(file);
  }
  for (const file of graph.keys()) visit(file);
}
