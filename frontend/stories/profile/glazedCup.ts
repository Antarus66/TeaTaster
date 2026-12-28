import type { Intensity } from '@/shared/types/tasting';
import type { ProfileData } from '@/shared/types/profile';
import { flowingTree } from '@/design-system/organisms/StyleGallery/WheelPreview/spring';

// Spring Mist, the six-infusion reference shared by both Glazed Cup views.
const pours: Record<string, Intensity>[] = [
  { jasmine: 3, bergamot: 3, 'mown-grass': 4, 'light-honey': 1, moss: 2 },
  { jasmine: 4, bergamot: 4, 'mown-grass': 3, 'light-honey': 2, almond: 2, moss: 3, pear: 3 },
  {
    jasmine: 5,
    bergamot: 3,
    'mown-grass': 2,
    'light-honey': 4,
    almond: 3,
    moss: 2,
    pear: 4,
    cinnamon: 2,
  },
  { jasmine: 4, pear: 3, 'light-honey': 5, almond: 4, cinnamon: 3, sandal: 2, 'mown-grass': 1 },
  { jasmine: 3, 'light-honey': 4, almond: 3, cinnamon: 4, sandal: 3, moss: 3 },
  { jasmine: 2, 'light-honey': 2, almond: 2, cinnamon: 3, sandal: 4, moss: 4 },
];
export const glazedCup = {
  tree: flowingTree,
  tracking: true,
  groups: pours.map((intensities, i) => ({
    number: i + 1,
    picks: Object.keys(intensities),
    intensities,
    fields: [],
  })),
} satisfies ProfileData;

const samples = glazedCup.groups;
export const cupSamples = {
  reference: glazedCup,
  empty: { ...glazedCup, groups: [{ number: 1, picks: [], fields: [] }] },
  session: { ...glazedCup, tracking: false, groups: [{ ...samples[0], number: undefined }] },
  sparse: { ...glazedCup, groups: [samples[0], { ...samples[1], number: 20 }] },
  dense: {
    ...glazedCup,
    groups: Array.from({ length: 20 }, (_, i) => ({
      ...samples[i % samples.length],
      number: i + 1,
    })),
  },
} satisfies Record<string, ProfileData>;
