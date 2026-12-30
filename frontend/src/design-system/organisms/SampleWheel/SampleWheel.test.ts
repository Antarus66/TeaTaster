import { expect, test } from 'vitest';

import {
  sampleGroups,
  sampleNotes,
  sampleProjectionTime,
} from '@/design-system/organisms/SampleWheel/SampleWheel';
import { dianHong } from '@/design-system/profile/dianHong';
import { stops } from '@/design-system/profile/projection/projection';

const infusions = dianHong.groups.map((group) => ({ ...group, fields: [] }));

test('sample edits filter only controlled aromas and preserve all eight infusions', () => {
  const selected = sampleNotes.map((note) => note.id);
  const original = structuredClone(infusions);

  expect(sampleGroups(selected)).toEqual(original);

  for (const id of selected) {
    const groups = sampleGroups(selected.filter((candidate) => candidate !== id));
    expect(groups).toEqual(
      original.map((group) => ({
        ...group,
        picks: group.picks.filter((pick) => pick !== id),
      })),
    );
  }

  expect(sampleGroups([])).toEqual(
    original.map((group) => ({
      ...group,
      picks: group.picks.filter((pick) => !selected.includes(pick)),
    })),
  );
  expect(sampleGroups(selected)).toEqual(original);
  expect(infusions).toEqual(original);
});

test('the numbered steps resolve to the shared projection stops', () => {
  expect([0, 1, 2].map(sampleProjectionTime)).toEqual([stops.wheel, stops.profile, stops.tower]);
});
