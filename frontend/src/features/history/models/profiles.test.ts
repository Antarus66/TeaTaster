import { expect, test } from 'vitest';
import { prepareTimeline } from '@/features/history/models/profiles';
import type { HistoryResponse } from '@/features/history/types/history.types';

const slot = { id: 'lemon', color: '#ccbbaa', en: 'Lemon', ua: 'Лимон' };
const drawing = { color: 'white', bands: [], slots: [slot, { ...slot, id: 'lime' }] };
const face = { publication_id: 7, revision: 1, drawing };
const first = { number: 1, picks: ['lemon'], intensities: { lemon: 2 } };
const groups = [
  first,
  { ...first, number: 3, intensities: { lemon: 5 } },
  { number: 4, picks: [] },
];
const row = {
  id: 2,
  tracking: true,
  choices: [slot],
  started_at: '2026-01-01T10:00:00Z',
  tea: { id: 5, name: 'Spring', type: 1, type_name: 'Green', archived_at: null },
  profile: { publication_id: 7, groups },
};
const page: HistoryResponse = {
  total: 2,
  aromas: [slot],
  results: [
    row,
    {
      ...row,
      id: 1,
      tracking: false,
      profile: { publication_id: 7, groups: [{ picks: ['lemon'] }] },
    },
  ],
  profile_faces: [face],
};

test('one pinned tree serves independent tracked and untracked observations without mutating the document', () => {
  const before = structuredClone(page);
  const [a, b] = prepareTimeline(page).results;
  expect(a.profile.tree).toBe(b.profile.tree);
  expect(a.profile.tree?.leaves()).toHaveLength(2);
  expect(a.profile.groups.map((g) => g.number)).toEqual([1, 3, 4]);
  expect(a.profile.groups.map((g) => g.intensities?.lemon)).toEqual([2, 5, undefined]);
  expect(b.profile.groups[0].number).toBeUndefined();
  expect(page).toEqual(before);
  const absent = prepareTimeline({ ...page, profile_faces: [{ ...face, drawing: null }] });
  expect(absent.results[0].profile.tree).toBeNull();
  expect(absent.results[0].choices).toEqual([slot]);
});

test.each([
  { profile_faces: [] },
  { profile_faces: [face, face] },
  { profile_faces: [face, { ...face, publication_id: 8 }] },
  { profile_faces: [{ ...face, drawing: { ...drawing, slots: drawing.slots.slice(1) } }] },
  { results: [{ ...row, tracking: false }] },
  { results: [{ ...row, choices: [] }] },
])('rejects an inconsistent publication or row %#', (change) => {
  expect(() => prepareTimeline({ ...page, ...change })).toThrow();
});

test.each([
  [first, first],
  [{ ...first, number: 0 }],
  [{ ...first, number: 21 }],
  [{ picks: ['lemon'] }],
  [{ ...first, picks: ['lemon', 'lemon'] }],
  [{ ...first, intensities: { lime: 3 } }],
  [{ ...first, intensities: { lemon: 6 } }],
])('rejects invalid groups %#', (...invalid) => {
  const profile = { ...row.profile, groups: invalid };
  expect(() => prepareTimeline({ ...page, results: [{ ...row, profile }] })).toThrow();
});
