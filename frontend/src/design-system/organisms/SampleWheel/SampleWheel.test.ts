import { expect, test } from 'vitest';

import {
  sampleGroups,
  sampleNotes,
  sampleProjectionTime,
} from '@/design-system/organisms/SampleWheel/SampleWheel';
import { dianHong } from '@/design-system/profile/dianHong';
import { stops } from '@/design-system/profile/projection/projection';

test('sample edits filter only controlled aromas and preserve all eight infusions', () => {
  const selected = sampleNotes.map((note) => note.id);
  const original = structuredClone(dianHong.groups).map((group) => ({ ...group, fields: [] }));

  expect(selected).toEqual(['dark-honey', 'malt', 'sample-6-4']);
  expect(original).toHaveLength(8);
  expect(original.flatMap((group) => group.picks)).toHaveLength(38);
  expect(sampleGroups(selected)).toEqual(original);

  for (const id of selected) {
    const groups = sampleGroups(selected.filter((candidate) => candidate !== id));
    expect(groups).toEqual(
      original.map((group) => ({
        ...group,
        picks: group.picks.filter((pick) => pick !== id),
        intensities: Object.fromEntries(
          Object.entries(group.intensities ?? {}).filter(([pick]) => pick !== id),
        ),
      })),
    );
  }

  const remaining = sampleGroups([]);
  expect(remaining.map((group) => group.picks)).toEqual(
    original.map((group) => group.picks.filter((id) => !selected.includes(id))),
  );
  expect(sampleGroups(selected)).toEqual(original);
});

test('the numbered steps resolve to the shared projection stops', () => {
  expect([0, 1, 2].map(sampleProjectionTime)).toEqual([stops.wheel, stops.profile, stops.tower]);
});
