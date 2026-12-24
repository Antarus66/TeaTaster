import { test, expect } from 'vitest';
import { bounded, permitted, checkBridge } from '../migration/check.mjs';
test('frozen set rejects substitutions and growth', () => {
  const original = { file: 'tests', rule: 'FILES', message: 'split: a, b' };
  const ok = (files) => bounded(original, original, new Map(files.map((f) => ['tests/' + f, 1])));
  expect(ok(['a', 'b'])).toBe(true);
  expect(ok(['a', 'c'])).toBe(false);
  expect(ok(['a', 'b', 'c'])).toBe(false);
  expect(bounded({ ...original, file: 'src' }, original, new Map())).toBe(false);
});
test('only named consumers can forward to a mapped public API', () => {
  const api = 'src/features/history/index.ts',
    old = 'components/Timeline.tsx',
    target = 'src/features/history/components/Timeline/Timeline.tsx',
    user = 'pages/index.tsx';
  expect(permitted(api, [old], { [old]: target })).toBe(true);
  expect(permitted(target, [old], { [old]: target })).toBe(false);
  expect(permitted(api, [], {})).toBe(false);
  const graph = new Map([
    [old, new Set([api])],
    [user, new Set([old])],
  ]);
  expect(checkBridge(old, api, graph, [user])).toBe(true);
  graph.delete(user);
  expect(checkBridge(old, api, graph, [user])).toBe(false);
  graph.set(target, new Set([old]));
  expect(checkBridge(old, api, graph, [target])).toBe(false);
});
