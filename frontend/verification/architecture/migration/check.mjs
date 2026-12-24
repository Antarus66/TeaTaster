import { readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { entry, owner } from '../policy.mjs';

export const legacy = ['pages', 'models', 'design-system', 'styles', 'components', 'i18n'];
const read = (name) => readFileSync(new URL(name, import.meta.url), 'utf8');

export function permitted(target, originals, moves) {
  if (originals.includes(target)) return true;
  return (
    entry(target) && originals.some((old) => moves[old] && owner(moves[old]) === owner(target))
  );
}

export function checkBridge(bridge, target, graph, callers) {
  const actual = [...graph].filter(([, targets]) => targets.has(bridge)).map(([key]) => key);
  return (
    actual.length > 0 &&
    actual.every((file) => callers.includes(file) && !file.startsWith('src/')) &&
    entry(target) &&
    graph.get(bridge)?.size === 1 &&
    graph.get(bridge).has(target)
  );
}

export function bounded(error, baseline, files) {
  if (error.rule !== baseline.rule || error.file !== baseline.file) return false;
  if (error.rule === 'CYCLE') return error.message === baseline.message;
  if (error.rule !== 'FILES') return false;
  const members = baseline.message.split(': ')[1].split(', ');
  return [...files.keys()]
    .filter((file) => dirname(file) === error.file)
    .every((file) => members.includes(file.split('/').pop()));
}

export function transition(files, graph, findings, report) {
  const original = read('original.json');
  if (
    createHash('sha256').update(original).digest('hex') !==
    '555d8e68257182807203d00a99d8d72deab49384640eb39e3d30a60dd02749a3'
  )
    throw Error('restore frozen original.json');
  const { edges, errors } = JSON.parse(original);
  const moves = JSON.parse(read('moves.json'));
  const { active, redirects, bridges } = JSON.parse(read('active.json'));
  for (const path of Object.keys(edges)) {
    if (!files.has(path) && !files.has(moves[path]))
      report('MOVE', path, 1, 'restore source or its approved destination ' + moves[path]);
  }
  for (const [file, targets] of graph) {
    if (!legacy.includes(file.split('/')[0])) continue;
    if (!edges[file]) report('MOVE', file, 1, 'use src for new files');
    for (const target of targets)
      if (
        !permitted(target, edges[file] ?? [], moves) &&
        !(entry(target) && redirects[file]?.includes(target))
      )
        report('EDGE', file, 1, 'unapproved legacy edge ' + target);
  }
  for (const [file, { target, callers }] of Object.entries(bridges))
    if (!checkBridge(file, target, graph, callers))
      report('BRIDGE', file, 1, 'remove unused or reversed bridge');
  for (const key of active) {
    const baseline = errors.find((error) => error.rule + ' ' + error.file === key);
    const item = findings.find((error) => baseline && bounded(error, baseline, files));
    if (item) {
      item.warning = true;
      item.message = 'legacy ' + item.message;
    } else report('STALE', key, 1, 'remove stale or invalid allowance');
  }
}
