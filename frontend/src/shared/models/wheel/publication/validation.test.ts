import { expect, test } from 'vitest';

import { resolveDrawing } from '@/shared/models/wheel/publication/edition';
import {
  publishedWheel,
  reviewRoot,
  validateWheel,
} from '@/shared/models/wheel/publication/validation';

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
  const edition = { key: 'room', name: 'Tea Room', style: 'classic', artwork_version: 1 };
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

test('Flowing hues requires paired revision and artwork except for public reads', () => {
  const edition = { key: 'minimal', name: 'Minimalist', style: 'minimalist', artwork_version: 2 };
  const note = { ...leaf, cs: 'Bobule' };
  const group = { ...note, kind: 'category', id: 'group', children: [note] };
  const family = { ...group, id: 'family', children: [group] };
  const tree = { ...root, children: [family] };
  const publication = { ...source, root: tree, revision: 3, edition };
  const alternatives = [{ ...edition, id: 8 }];
  const eligible = new Set<string>();
  expect(publishedWheel({ ...publication, alternatives }).root).toBe(tree);
  expect(publishedWheel({ ...source, alternatives }).alternatives).toEqual(alternatives);
  expect(reviewRoot({ root: tree, revision: 3 })).toBe(tree);
  expect(validateWheel(publication, true, eligible)).toEqual(new Set(['berry']));
  expect(eligible).toEqual(new Set(['berry']));

  for (const invalid of [
    { edition: undefined },
    { edition: { ...edition, key: 'lotus' } },
    { edition: { ...edition, style: 'classic' } },
    { edition: { ...edition, artwork_version: 1 } },
    { edition: { ...edition, artwork_version: 3 } },
    { revision: 1 },
    { revision: 2 },
    { revision: 4 },
    { alternatives: [{ ...edition, key: 'room', id: 9 }] },
    { root: { ...tree, children: [group] } },
    { root: { ...tree, children: [{ ...family, ring: 'character' }] } },
  ]) {
    expect(() => publishedWheel({ ...publication, ...invalid })).toThrow();
  }

  expect(() => reviewRoot({ root, revision: 3 })).toThrow();
});

test('identical trees retain distinct published, offered and public drawings', () => {
  const edition = {
    key: 'cloudy-mountains',
    name: 'Cloudy Mountains',
    style: 'cloudy-mountains',
    artwork_version: 1,
  };
  const glaze = { key: 'minimal', name: 'Glazed Cup', style: 'minimalist', artwork_version: 2 };
  const note = { ...leaf, cs: 'Bobule' };
  const group = { ...note, kind: 'category', id: 'group', children: [note] };
  const family = { ...group, id: 'family', children: [group] };
  const tree = { ...root, children: [family] };
  const version = { ...source, revision: 4, edition, root: tree };
  const choices = [
    { ...edition, id: 8 },
    { ...glaze, id: 9 },
  ];
  expect(publishedWheel({ ...version, alternatives: choices }).root).toBe(tree);
  expect(reviewRoot({ revision: 4, root: tree })).toBe(tree);
  expect(validateWheel(version, true)).toEqual(new Set(['berry']));
  expect(resolveDrawing(choices[0])).toBe('cloudy-mountains');
  expect(resolveDrawing(undefined, 4)).toBe('cloudy-mountains');
  expect(resolveDrawing(glaze, 3)).toBe('flowing');
  expect(resolveDrawing(undefined, 3)).toBe('flowing');

  for (const fields of [{ key: 'other' }, { style: 'classic' }, { artwork_version: 2 }]) {
    const wrong = { ...edition, ...fields };
    expect(() => publishedWheel({ ...version, edition: wrong })).toThrow();
    expect(() => publishedWheel({ ...source, edition: wrong })).toThrow();
    expect(() => publishedWheel({ ...source, alternatives: [{ ...wrong, id: 8 }] })).toThrow();
  }

  for (const invalid of [
    { edition: undefined },
    { edition: glaze },
    { revision: 1 },
    { revision: 2 },
    { revision: 3 },
    { revision: 5 },
    { root: { ...tree, children: [group] } },
    { root: { ...tree, children: [{ ...family, cs: undefined }] } },
    { root: { ...tree, children: [{ ...family, ring: 'taste' }] } },
    { root: { ...tree, children: [{ ...family, children: [group, group] }] } },
  ]) {
    expect(() => publishedWheel({ ...version, ...invalid })).toThrow();
    expect(() => reviewRoot({ ...version, ...invalid })).toThrow();
  }
});

test('Citrus requires the pinned publication except on the public tree', () => {
  const edition = { key: 'citrus', name: 'Citrus', style: 'citrus', artwork_version: 1 };
  const note = { ...leaf, cs: 'Bobule' };
  const group = { ...note, kind: 'category', id: 'group', children: [note] };
  const family = { ...group, id: 'family', children: [group] };
  const tree = { ...root, children: [family] };
  const publication = { ...source, root: tree, revision: 5, edition };
  const alternatives = [{ ...edition, id: 8 }];

  expect(publishedWheel({ ...publication, alternatives }).root).toBe(tree);
  expect(reviewRoot({ revision: 5, root: tree })).toBe(tree);
  expect(reviewRoot(publication)).toBe(tree);

  for (const invalid of [
    { edition: undefined },
    { edition: { ...edition, key: 'minimal' } },
    { edition: { ...edition, style: 'minimalist' } },
    { edition: { ...edition, artwork_version: 2 } },
    { revision: 2 },
    { revision: 3 },
    { revision: 4 },
    { alternatives: [{ ...edition, key: 'room', id: 9 }] },
    { root: { ...tree, children: [group] } },
  ]) {
    expect(() => publishedWheel({ ...publication, ...invalid })).toThrow();
    expect(() => reviewRoot({ ...publication, ...invalid })).toThrow();
  }
});

test('Lotus folio on TeaWheel has a distinct private and public contract', () => {
  const edition = { key: 'lotus', name: 'Lotus folio', style: 'lotus', artwork_version: 2 };
  const note = { ...leaf, cs: 'Bobule' };
  const group = { ...note, kind: 'category', id: 'group', children: [note] };
  const family = { ...group, id: 'family', children: [group] };
  const tree = { ...root, children: [family] };
  const publication = { ...source, root: tree, revision: 6, edition };
  expect(publishedWheel(publication).root).toBe(tree);
  expect(reviewRoot({ revision: 6, root: tree })).toBe(tree);
  expect(resolveDrawing(edition)).toBe('lotus');
  expect(resolveDrawing(undefined, 6)).toBe('lotus');
  expect(resolveDrawing(undefined, 3)).toBe('flowing');
  expect(resolveDrawing({ ...edition, artwork_version: 1 }, 2)).toBe('legacy');

  for (const invalid of [
    { edition: undefined },
    { edition: { ...edition, key: 'minimal' } },
    { edition: { ...edition, style: 'minimalist' } },
    { edition: { ...edition, artwork_version: 1 } },
    { revision: 2 },
    { revision: 3 },
    { revision: 7 },
    { root },
    { root: { ...tree, children: [{ ...family, ring: 'taste' }] } },
  ]) {
    expect(() => publishedWheel({ ...publication, ...invalid })).toThrow();
    expect(() => reviewRoot({ ...publication, ...invalid })).toThrow();
  }
});

test.each([
  ['ink-currents', 'brush', 7],
  ['ripple-pools', 'ripple', 8],
  ['mountain-fan', 'folds', 9],
] as const)(
  '%s requires a registered publication or compatible named assignment',
  (key, style, revision) => {
    const edition = { key, name: key, style, artwork_version: 1 };
    const note = { ...leaf, cs: 'Bobule' };
    const group = { ...note, id: 'group', kind: 'category', children: [note] };
    const tree = { ...root, children: [{ ...group, id: 'family', children: [group] }] };
    const current = { ...source, edition, revision, root: tree };
    expect(publishedWheel(current)).toEqual(current);
    expect(reviewRoot({ root: tree, revision })).toBe(tree);
    const named = { ...edition, key: 'seasonal', premium: true, composition: 'TeaWheel' };
    expect(publishedWheel({ ...current, edition: named }).edition).toEqual(named);

    for (const invalid of [
      { ...edition, key: 'ad-hoc' },
      { ...edition, artwork_version: 2 },
      { ...edition, style: 'classic' },
      { ...named, premium: false },
      { ...named, composition: 'TeaRoom' },
      { ...named, composition: undefined },
    ]) {
      expect(() => publishedWheel({ ...current, edition: invalid })).toThrow();
    }

    expect(() => reviewRoot({ revision: 999, root: tree })).toThrow();
  },
);
