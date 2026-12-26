import { expect, test } from 'vitest';

import { toggle } from '@/features/tasting/models/selections';

import { submission } from '@/features/tasting/models/draft';
import { visibleGroups } from '@/features/tasting/models/infusions/groups';

const rows = (d) =>
  visibleGroups(
    d,
    Object.keys(d.picks).map((id) => ({ id, label: () => id })),
    'en',
  );

test('an empty current number is only a display row', () => {
  const d = {
    tea: 2,
    wheel: { id: 3 },
    tracking: true,
    picks: {},
    current: 1,
    brewing: { 20: { weight: 20 } },
  };
  expect(rows(d)[0]).toMatchObject({ number: 1, temporary: true, current: true });
  const jump = { ...d, picks: { a: [1, 20] }, current: 20 };
  const removed = toggle(jump, 'a', 20);
  expect(rows(removed).map((g) => g.number)).toEqual([1, 20]);
  expect(submission(removed).groups.map((g) => g.number)).toEqual([1]);
  expect(rows({ ...removed, tracking: false }).map((g) => g.number)).toEqual([0]);
  expect(rows({ ...removed, current: 3, picks: { a: [4] } }).map((g) => g.number)).toEqual([3, 4]);
});

test('crowded tray keeps one active number', () => {
  const counts = [4, 6, 8, 6, 4, 3];
  const picks = Object.fromEntries(
    Array.from({ length: 8 }, (_, k) => [
      String(k),
      counts.flatMap((n, i) => (n > k ? [i + 1] : [])),
    ]),
  );
  const groups = rows({ current: 3, tracking: true, picks });
  expect(groups.map((g) => g.items.length)).toEqual(counts);
  expect(groups.filter((g) => g.current).map((g) => g.number)).toEqual([3]);
});

test('projects strengths in the matching group or session only', () => {
  const d = {
    tracking: true,
    current: 3,
    picks: { a: [1, 2] },
    intensities: { 0: { a: 3 }, 1: { a: 4 }, 2: { a: 2 } },
  };
  expect(rows(d).map((row) => row.intensities)).toEqual([{ a: 4 }, { a: 2 }, undefined]);
  expect(rows({ ...d, tracking: false })[0].intensities).toEqual({ a: 3 });
});
