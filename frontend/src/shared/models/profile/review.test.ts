import { expect, it, vi } from 'vitest';

import { projectReview, selectReview } from '@/shared/models/tasting';
import type { Display } from '@/shared/types/tasting';
import i18n from '@/shared/i18n';

import { reviewProfile } from '@/shared/models/profile/review';
import { profileResult } from '@stories/profile/profileFixtures';

const saved: Display = {
  ...profileResult,
  groups: [
    {
      number: 1,
      picks: ['0', '1'],
      intensities: { '0': 4, '1': 3 },
      temperature: 85,
    },
    { number: 2, picks: ['0', '4', '9'], intensities: { '0': 2, '4': 5 } },
  ],
};

const project = (record: Display) =>
  projectReview(record, 'ua', (key) => i18n.t(key, { lng: 'ua' }));

it('keeps every occurrence when the owner or public review has a filter', () => {
  const before = JSON.stringify(saved);

  for (const record of [saved, { ...saved, id: 1, saved_at: saved.started_at }]) {
    const model = project(record);
    const data = reviewProfile(model, record.tracking);
    expect(selectReview(model, 2).shown).toHaveLength(1);
    expect(data.groups.map((g) => g.intensities?.['0'])).toEqual([4, 2]);
    expect(data.groups[1].picks).toContain('9');
    expect(data.groups[1].intensities?.['9']).toBeUndefined();
    expect(data.groups[0].fields[0]).toMatchObject({ value: 85, unit: '°C' });
    expect(data.groups[1].fields).toEqual([]);
  }

  expect(JSON.stringify(saved)).toBe(before);
});

it('keeps the session unnumbered and can read old and missing trees without a current wheel or local draft', () => {
  const read = vi.spyOn(Storage.prototype, 'getItem');
  const fetch = vi.spyOn(globalThis, 'fetch');
  try {
    const session = {
      ...saved,
      tracking: false,
      groups: [{ picks: ['0', '1'] }],
    };
    const data = reviewProfile(project(session), false);
    expect(data.groups[0].number).toBeUndefined();
    expect(data.groups[0].intensities).toBeUndefined();
    const missing = reviewProfile(
      project({ ...saved, wheel: { ...saved.wheel, revision: 0 } }),
      true,
    );
    expect(missing.tree).toBeNull();
    expect(missing.groups[0].fields[0].value).toBe(85);
    expect(read).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
  } finally {
    read.mockRestore();
    fetch.mockRestore();
  }
});

it('distinguishes retired and renamed IDs with the same translated name across gaps', () => {
  const old: Display = {
    ...saved,
    wheel: {
      ...saved.wheel,
      root: {
        color: '',
        children: ['retired', 'renamed'].map((id) => ({
          kind: 'leaf',
          id,
          en: id,
          ua: 'Лимон',
          color: id === 'retired' ? 'olive' : 'orange',
        })),
      },
    },
    groups: [
      { number: 20, picks: ['retired'] },
      { number: 3, picks: ['retired', 'renamed'] },
    ],
  };
  const data = reviewProfile(project(old), true);
  expect(data.groups.map((g) => [g.number, g.picks])).toEqual([
    [3, ['renamed', 'retired']],
    [20, ['retired']],
  ]);
  expect(data.tree?.leaves().map((a) => a.getColor())).toEqual(['olive', 'orange']);
});
