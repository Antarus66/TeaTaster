import { expect, test } from 'vitest';

import { publishedWheel, reviewRoot } from '@/shared/models/wheel/validation';

const leaf = { kind: 'leaf', id: 'berry', en: 'Berry', ua: 'Ягода', color: '' };
const root = { color: 'white', children: [leaf] };
const source = { id: 1, published: '2026-02-01T10:00:00Z', revision: 2, root };

test.each([1, 2])(
  'legacy and Czech labels in revision %i require no public metadata',
  (revision) => {
    expect(publishedWheel({ ...source, revision }).root).toBe(root);
    const local = { ...root, children: [{ ...leaf, cs: 'Bobule' }] };
    expect(reviewRoot({ revision, root: local })).toBe(local);
  },
);

test('missing revision, malformed publications and incomplete label sets fail independently', () => {
  for (const invalid of [
    { id: 0 },
    { id: 1.5 },
    { published: '' },
    { revision: undefined },
    { revision: 3 },
    { root: 1 },
    { root: null },
    { root: { children: [leaf] } },
    { root: { ...root, children: [] } },
  ]) {
    expect(() => publishedWheel({ ...source, ...invalid })).toThrow();
  }

  for (const node of [
    { id: 4 },
    { color: 22 },
    { kind: 'category' },
    { en: '' },
    { ua: 3 },
    { children: [leaf] },
    { ring: 'other' },
    { cs: '' },
  ]) {
    expect(() =>
      reviewRoot({ ...source, root: { ...root, children: [{ ...leaf, ...node }] } }),
    ).toThrow();
  }

  expect(() => reviewRoot({ ...source, root: { ...root, children: [leaf, leaf] } })).toThrow();
  expect(() =>
    reviewRoot({
      ...source,
      root: { ...root, children: [leaf, { ...leaf, id: 'two', cs: 'Dvě' }] },
    }),
  ).toThrow('Incomplete');
});

test('pinned editions are independent of selectable free wheels', () => {
  const edition = { key: 'room', name: 'T room', style: 'classic', artwork_version: 1 };
  const room = { ...edition, id: 1 };
  const premium = { ...edition, key: 'ink', style: 'brush' };
  const current = { ...source, edition, alternatives: [room] };
  expect(publishedWheel(current)).toEqual(current);
  expect(reviewRoot({ ...source, edition: premium })).toBe(root);

  for (const invalid of [
    { key: 'with space' },
    { name: '' },
    { style: 'unknown' },
    { artwork_version: 0 },
    { artwork_version: 1.5 },
  ]) {
    expect(() => reviewRoot({ ...source, edition: { ...edition, ...invalid } })).toThrow();
  }

  for (const alternatives of [
    null,
    [null],
    [{ ...room, id: -1 }],
    [{ ...premium, id: 2 }],
    [room, { ...room, id: 2 }],
    [room, { ...room, key: 'another' }],
  ]) {
    expect(() => publishedWheel({ ...current, alternatives })).toThrow();
  }
});
