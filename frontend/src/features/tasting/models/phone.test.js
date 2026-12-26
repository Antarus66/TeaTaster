import { expect, test } from 'vitest';

import { phoneWheel } from '@/shared/utils/wheelSize';

import { shortcuts, showDetails, toggleGroup } from '@/features/tasting/models/phone';

test('window follows sparse direct entry and stops at 20', () => {
  expect(shortcuts(2)).toEqual({ numbers: [1, 2, 3], next: 3 });
  expect(shortcuts(1).numbers).toEqual([1, 2, 3]);
  expect(shortcuts(15).numbers).toEqual([14, 15, 16]);
  expect(shortcuts(20)).toEqual({ numbers: [18, 19, 20], next: 20 });
});

test('inactive inspection is independent of the current draft and pending state', () => {
  const open = new Set([1]);
  expect(toggleGroup(open, 3)).toEqual(new Set([1, 3]));
  expect(open).toEqual(new Set([1]));
  expect(toggleGroup(open, 1).size).toBe(0);
  expect(showDetails('b', 'a', false)).toBe(false);
  expect(showDetails('b', 'a', true)).toBe(true);
  expect(showDetails('a', 'a', false)).toBe(true);
  expect(showDetails(undefined, null, false)).toBe(false);
});

test('wheel shrinks to expose focused editor without disappearing', () => {
  expect(phoneWheel(390, 844, false)).toBe(358);
  expect(phoneWheel(320, 568, false)).toBe(209);
  expect(phoneWheel(320, 330, true)).toBe(43);
  expect(phoneWheel(740, 360, false)).toBeUndefined();
});
