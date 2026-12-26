import { afterEach, expect, it } from 'vitest';

import { submission, type Draft } from '@/features/tasting/models/draft';
import i18n from '@/shared/i18n';
import { key, load } from '@/features/tasting/services/drafts';
import { setIntensity, toggle, withPicks } from '@/features/tasting/models/selections';

import { liveProfile } from '@/features/tasting/models/infusions/liveProfile';
import { historicalWheel } from '@stories/review/historicalWheel';
import { profileTree } from '@stories/profile/profileFixtures';

const initial: Draft = {
  id: 'local',
  revision: 1,
  owner: 'guest',
  started: '2026-12-19T13:00:00Z',
  tea: 1,
  wheel: { ...historicalWheel, id: 1 },
  tracking: true,
  current: 3,
  picks: { '0': [1, 3], '1': [1], '3': [3] },
  intensities: { 0: { '0': 3 }, 1: { '0': 5 } },
  brewing: { 0: { temperature: 70 }, 1: { seconds: 15 }, 3: { seconds: 45 } },
};

const profile = (d: Draft) =>
  liveProfile(d, profileTree, 'en', (key) => i18n.t(key, { lng: 'en' }));

afterEach(() => localStorage.removeItem(key));

it('uses only committed rows and the matching readings even while editing an empty group', () => {
  const draft = { ...initial, current: 20 };
  const { groups } = profile(draft);
  expect(groups.map((g) => g.number)).toEqual([1, 3]);
  expect(groups.map((g) => g.fields.map((f) => f.value))).toEqual([[15], [45]]);

  for (const [i, row] of submission(draft).groups.entries()) {
    expect(groups[i].number).toBe(row.number);
    expect(new Set(groups[i].picks)).toEqual(new Set(row.picks));
    expect(groups[i].intensities).toEqual(row.intensities);
  }

  expect(profile({ ...draft, picks: {}, tracking: false }).groups).toEqual([]);
  const off = profile({ ...draft, tracking: false });
  expect(off.groups).toHaveLength(1);
  expect(off.groups[0].number).toBeUndefined();
  expect(off.groups[0].intensities).toEqual({ '0': 3 });
  expect(off.groups[0].fields.map((f) => f.value)).toEqual([70]);
});

it('follows clear, reassignment, ordinary picks and occurrence removal', () => {
  const plain = toggle(initial, '4');
  const rated = setIntensity(plain, '0', 4);
  expect(profile(rated).groups[1].intensities).toEqual({ '0': 4 });
  const cleared = setIntensity(rated, '0');
  expect(profile(cleared)).toEqual(profile(plain));
  const removed = toggle(rated, '0', 1);
  expect(profile(removed).groups[0].picks).toEqual(['1']);
  expect(profile(removed).groups[1].intensities).toEqual({ '0': 4 });
  const assigned = withPicks(removed, { '0': [6], '4': [1] });
  expect(profile(assigned).groups.map((g) => [g.number, g.intensities])).toEqual([
    [1, undefined],
    [6, undefined],
  ]);
});

it.each([1, 2, 3])(
  'reads restored schema %i without changing the saved draft or pending request',
  (schema) => {
    const draft = {
      ...initial,
      tracking: false,
      picks: { '0': [] },
      intensities: schema === 3 ? { 0: { '0': 3 as const } } : undefined,
    };
    const pending = submission(draft);
    const stored = JSON.stringify({
      schema,
      slots: {
        guest: [{ ...draft, picks: schema === 1 ? ['0'] : draft.picks, pending }],
      },
    });
    localStorage.setItem(key, stored);
    const restored = load().slots.guest[0];
    const before = JSON.stringify(restored);
    Object.freeze(restored.pending);
    const row = profile(restored).groups[0];
    expect(row.picks).toEqual(['0']);
    expect(row.intensities).toEqual(pending.groups[0].intensities);
    expect(JSON.stringify(restored)).toBe(before);
    expect(localStorage.getItem(key)).toBe(stored);
  },
);
