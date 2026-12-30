import { expect, test } from 'vitest';

import {
  sampleGroups,
  sampleSelection,
  sampleProjectionTime,
} from '@/design-system/organisms/SampleWheel/SampleWheel';
import { dianHong } from '@/design-system/profile/dianHong';
import { stops } from '@/design-system/profile/projection/projection';

test('sample edits preserve the original occurrences and add new aromas to the first infusion', () => {
  const selected = sampleSelection;
  const original = structuredClone(dianHong.groups).map((group) => ({ ...group, fields: [] }));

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

  expect(sampleGroups([])).toEqual(
    original.map((group) => ({
      ...group,
      picks: [],
      intensities: {},
    })),
  );
  const added = 'sample-4-8';
  expect(sampleGroups([...selected, added])).toEqual(
    original.map((group, index) => ({
      ...group,
      picks: index === 0 ? [...group.picks, added] : group.picks,
    })),
  );
  expect(sampleGroups(selected)).toEqual(original);
});

test('the numbered steps resolve to the shared projection stops', () => {
  expect([0, 1, 2].map(sampleProjectionTime)).toEqual([stops.wheel, stops.profile, stops.tower]);
});
