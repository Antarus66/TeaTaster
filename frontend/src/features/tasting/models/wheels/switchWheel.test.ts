import { afterEach, expect, test } from 'vitest';

import { submission, type Draft } from '@/features/tasting/models/draft';
import { switchWheel } from '@/features/tasting/models/wheels/switchWheel';
import { fresh, load, write } from '@/features/tasting/services/drafts';
import type { RawAroma, Wheel } from '@/shared/types/wheel';

const fruit: RawAroma = { id: 'fruit', kind: 'leaf', en: 'Lime', ua: 'Лайм', color: 'green' };
const flower = { ...fruit, id: 'flower', ua: 'Липа' };
const room = { key: 'room', name: 'Tea Room', style: 'classic', artwork_version: 1 };
const minimal = { key: 'minimal', name: 'Minimalist', style: 'minimalist', artwork_version: 1 };
const choice = { id: 2, ...minimal };
const alternatives = [{ id: 1, ...room }, choice];
const original: Wheel = {
  id: 1,
  edition: room,
  alternatives,
  published: '2026-03-01T10:00:00Z',
  revision: 2,
  root: { color: 'white', children: [fruit, flower] },
};
const family: RawAroma = {
  id: 'moved',
  kind: 'category',
  en: 'Citrus',
  ua: 'Цитрусові',
  color: 'gold',
  children: [{ ...fruit, en: 'Fresh lime', color: '' }],
};
const wheel: Wheel = {
  ...original,
  id: choice.id,
  edition: minimal,
  alternatives: undefined,
  root: { color: 'white', children: [family] },
};
const source: Draft = {
  ...fresh('guest', original, '2026-03-02T10:00:00Z'),
  tea: 3,
  notes: 'Second infusion',
  rating: 4,
  brewing: { 1: { seconds: '25' }, 2: { weight: 4 }, 5: { volume: 95 } },
  tracking: true,
  current: 2,
  picks: { fruit: [1, 5], flower: [1, 2, 5] },
  intensities: {
    0: { flower: 4, fruit: 2 },
    1: { flower: 2, fruit: 3 },
    2: { flower: 1 },
    5: { fruit: 5, flower: 4 },
  },
};

afterEach(() => localStorage.clear());

test.each([true, false])('an edition survives recovery with tracking %s', (tracking) => {
  const draft = { ...source, tracking };
  const replacement = switchWheel(draft, wheel, choice, alternatives);
  const expected = {
    ...draft,
    wheel: { ...wheel, alternatives },
    picks: { fruit: [1, 5] },
    intensities: { 0: { fruit: 2 }, 1: { fruit: 3 }, 5: { fruit: 5 } },
  };
  expect(replacement).toEqual(expected);
  expect(draft.picks.flower).toEqual([1, 2, 5]);
  write({ schema: 4, slots: { guest: [replacement] } });
  const [resumed] = load(true).slots.guest;
  expect(resumed).toEqual(expected);
  expect(submission(resumed)).toMatchObject({
    wheel: 2,
    groups: tracking
      ? [
          { number: 1, picks: ['fruit'], intensities: { fruit: 3 } },
          { number: 5, picks: ['fruit'], intensities: { fruit: 5 } },
        ]
      : [{ picks: ['fruit'], intensities: { fruit: 2 } }],
  });
});

test('new IDs with identical labels remove all selections even when tracking is off', () => {
  const draft = { ...source, tracking: false };
  const root = { ...wheel.root, children: [{ ...fruit, id: 'new' }] };
  expect(switchWheel(draft, { ...wheel, root }, choice, alternatives)).toEqual({
    ...draft,
    wheel: { ...wheel, root, alternatives },
    picks: {},
    intensities: {},
  });
});

test('a move to an inner ring preserves assignments without invalid outer strengths', () => {
  const root: Wheel['root'] = { ...wheel.root, children: [{ ...family, ring: 'taste' }] };
  const next = switchWheel(source, { ...wheel, root }, choice, alternatives);
  expect(next.picks).toEqual({ fruit: [1, 5] });
  expect(next.intensities).toEqual({});
});

test('a locked retry remains byte-for-byte unchanged', () => {
  const locked = { ...source, pending: submission(source) };
  const bytes = JSON.stringify(locked);
  expect(switchWheel(locked, wheel, choice, alternatives)).toBe(locked);
  expect(JSON.stringify(locked)).toBe(bytes);
});

test('a pinned response must identify the offered edition', () => {
  for (const mismatch of [
    { ...wheel, id: 3 },
    { ...wheel, edition: undefined },
    { ...wheel, edition: room },
    { ...wheel, edition: { ...minimal, artwork_version: 2 } },
    { ...wheel, edition: { ...minimal, style: 'brush' } },
  ]) {
    expect(() => switchWheel(source, mismatch, choice, alternatives)).toThrow();
  }
});
