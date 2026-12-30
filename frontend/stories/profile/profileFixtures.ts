import type { Display, Intensity } from '@/shared/types/tasting';
import type { Draft } from '@/features/tasting/models/draft';
import { AromaTree, layout } from '@/shared/models/wheel';
import type { ProfileData, ProfileGroup, ProfileState } from '@/shared/types/profile';

import { historicalWheel, selected } from '@stories/review/historicalWheel';
import { comparison } from '@stories/review/springMist';

export const profileTree = new AromaTree(historicalWheel.root);

export const profileState: ProfileState = {
  view: 'profile',
  panel: 'table',
  selection: { kind: 'all' },
  mesh: false,
  names: true,
  infusions: true,
};

const example: [number, number, string][] = [
  [82, 15, 'forest-fog bamboo mown-grass jasmine bergamot lemon character-fresh'],
  [85, 20, 'forest-fog bamboo jasmine osmanthus pear bergamot light-honey raspberry taste-sweet'],
  [89, 25, 'jasmine osmanthus pear fig raspberry light-honey vanilla almond character-bright'],
  [
    91,
    35,
    'osmanthus fig light-honey vanilla almond cinnamon roasted-chestnut caramel taste-velvety',
  ],
  [94, 50, 'fig dark-honey cinnamon roasted-chestnut heated-wood sandal moss character-rich'],
  [96, 75, 'dark-honey heated-wood sandal moss forest-fog taste-astringent'],
];

// Map the study's names once to the IDs of this historical wheel.
export const profileResult: Display & { wheel: typeof historicalWheel } = {
  ...comparison,
  wheel: historicalWheel,
  groups: example.map(([temperature, seconds, names], i) => ({
    number: i + 1,
    temperature,
    seconds,
    volume: 150,
    weight: 4,
    picks: names
      .split(' ')
      .map((name) => (selected.includes(name) ? String(selected.indexOf(name)) : name)),
  })),
};

const { outer } = layout(profileTree);

export const longProfile: Display = {
  ...profileResult,
  groups: Array.from({ length: 20 }, (_, i) => {
    const row = profileResult.groups[i % 6];

    return {
      ...row,
      number: i + 1,
      picks: [...outer.slice(i * 4, i * 4 + 5).map((a) => a.id), row.picks[row.picks.length - 1]],
    };
  }),
};

export const sparseProfile: Display & { wheel: typeof historicalWheel } = {
  ...profileResult,
  groups: profileResult.groups
    .slice(0, 2)
    .map((row, i) => ({ ...row, picks: i ? ['10', 'moss'] : ['10'] })),
};

// Project the identical pinned Spring Mist data into an editable, local fixture.
export function profileDraft(
  record: Display & { wheel: typeof historicalWheel } = profileResult,
): Draft {
  const picks: Draft['picks'] = {};
  const intensities: NonNullable<Draft['intensities']> = {};
  const brewing: NonNullable<Draft['brewing']> = {};

  for (const { number, picks: ids, intensities: scores, ...metrics } of record.groups) {
    for (const id of ids) {
      const numbers = (picks[id] ??= []);

      if (number) numbers.push(number);
    }

    brewing[number ?? 0] = metrics;

    if (scores) intensities[number ?? 0] = scores;
  }

  return {
    id: 'spring-profile',
    owner: 'member',
    revision: 1,
    started: record.started_at,
    tea: 1,
    wheel: { ...record.wheel, id: 1 },
    tracking: record.tracking,
    current: record.groups[2]?.number ?? 1,
    picks,
    intensities,
    brewing,
    rating: record.rating,
    notes: record.notes,
  };
}

function sample(groups: readonly ProfileGroup[], tracking = true): ProfileData {
  return { tree: profileTree, groups, tracking };
}

const rows = (record: Display) =>
  record.groups.map(({ number, picks, temperature, volume, weight, seconds }) => ({
    number,
    picks,
    fields: [
      {
        key: 'temperature',
        label: 'Temperature',
        value: Number(temperature),
        unit: '°C',
      },
      { key: 'volume', label: 'Volume', value: Number(volume), unit: 'ml' },
      { key: 'weight', label: 'Weight', value: Number(weight), unit: 'g' },
      { key: 'seconds', label: 'Time', value: Number(seconds), unit: 's' },
    ],
  }));

const reference = rows(profileResult);

// The six Spring Mist infusions with the illustrative strengths from the chosen lake study.
const poolScores: (Intensity | null)[][] = [
  [3, 4, 5, 3, 2, 4],
  [2, 4, 5, 3, 4, 3, null, 2],
  [5, 4, 3, 4, 2, null, 3, 5],
  [3, 5, 4, 4, 4, 2, 3, 5],
  [2, 5, 3, 4, 4, 3, 2],
  [3, 4, 5, 3, 1],
];
const measured = reference.map((row, index) => {
  const intensities: Record<string, Intensity> = {};
  row.picks
    .filter((id) => outer.some((leaf) => leaf.id === id))
    .forEach((id, position) => {
      const score = poolScores[index][position];

      if (score) intensities[id] = score;
    });
  return { ...row, intensities };
});

export const profileFixtures = {
  measured: sample(measured),
  spring: sample(reference),
  // Lemon 4 → 2. Light honey plots at 4 but has no recorded value.
  rated: sample([
    {
      number: 1,
      picks: ['0', '1'],
      intensities: { '0': 4, '1': 3 },
      fields: [],
    },
    {
      number: 2,
      picks: ['0', '4', '9'],
      intensities: { '0': 2, '4': 5 },
      fields: [],
    },
  ]),
  levels: sample([
    {
      number: 1,
      picks: ['0', '1', '4', '5', '6', '9'],
      intensities: { '0': 1, '1': 2, '4': 3, '5': 4, '6': 5 },
      fields: [],
    },
  ]),
  inner: sample([{ number: 1, picks: ['2', '3'], fields: [] }]),
  empty: sample([]),
  session: sample([{ picks: ['0', '1'], intensities: { '0': 3 }, fields: [] }], false),
  sparse: sample([reference[0], reference[2], { ...reference[5], number: 20 }]),
  oneAndTwo: sample(rows(sparseProfile)),
  many: sample(rows(longProfile)),
  unavailable: { ...sample(reference), tree: null },
} satisfies Record<string, ProfileData>;
