import type { TimelineData } from '@/features/history';
import type { Filters } from '@/features/history/models/historyFilters';
import type { Intensity } from '@/shared/types/tasting';
import { savedWheels } from '@stories/history/savedWheels';
import { calendarTypes } from '@stories/shell/calendar';

type Entry = TimelineData['results'][number];
type Sample = {
  id: number;
  name: string;
  producer: string;
  type: number;
  date: string;
  rating: number | null;
  design: keyof typeof savedWheels;
  infusions: Record<string, Intensity>[];
};

function tasting(sample: Sample): Entry {
  const { id, name, producer, type, date, rating, design, infusions } = sample;
  const { tree, edition, revision } = savedWheels[design];
  const groups = infusions.map((intensities, index) => ({
    number: index + 1,
    picks: Object.keys(intensities),
    intensities,
    fields: [],
  }));
  const chosen = new Set(groups.flatMap((group) => group.picks));
  const choices = tree
    .leaves()
    .filter((note) => chosen.has(note.id))
    .map((note) => ({ ...note.raw, color: note.getColor() }));

  if (choices.length !== chosen.size) throw Error('Unknown saved descriptor');

  return {
    id,
    rating,
    tracking: true,
    started_at: date + 'T12:15:00',
    tea: {
      id,
      name,
      type,
      producer,
      type_name: calendarTypes[type - 1].name,
      year: 2026,
      archived_at: null,
    },
    choices,
    profile: { tree, groups, tracking: true },
    wheel: { id, edition, revision },
  };
}

// Deterministic tea names, edition keys and observations from the approved album.
const results = [
  tasting({
    id: 1,
    name: 'Spring Mist',
    type: 1,
    producer: 'Cloud Ridge',
    date: '2026-12-20',
    rating: 5,
    design: 'shino',
    infusions: [
      { 'sample-0-1': 3, jasmine: 5, 'sample-2-8': 4, 'sample-3-9': 4, 'light-honey': 3, moss: 3 },
      {
        'sample-2-8': 5,
        'sample-3-9': 5,
        'light-honey': 4,
        almond: 3,
        sandal: 4,
        'sample-12-0': 4,
      },
      { jasmine: 3, pear: 5, 'light-honey': 5, almond: 4, sandal: 5, moss: 4 },
      { 'sample-0-1': 4, pear: 3, 'light-honey': 4, almond: 5, 'sample-12-0': 3 },
    ],
  }),
  tasting({
    id: 2,
    name: 'Golden Yunnan',
    type: 2,
    producer: 'Fengqing Tea Garden',
    date: '2026-12-18',
    rating: 4,
    design: 'citrus',
    infusions: [
      { bergamot: 5, 'sample-4-8': 4, 'dark-honey': 5, malt: 4, 'sample-10-0': 4 },
      { bergamot: 3, 'dark-honey': 4, 'dark chocolate': 5, malt: 5, cinnamon: 4, 'sample-10-0': 3 },
      { 'dark chocolate': 4, 'sample-4-8': 5, malt: 3, cinnamon: 5 },
    ],
  }),
  tasting({
    id: 3,
    name: 'Jade Dew',
    type: 3,
    producer: 'Uji Hills',
    date: '2026-12-12',
    rating: 5,
    design: 'cloudy-mountains',
    infusions: [
      { 'mown-grass': 5, 'green-peas': 5, jasmine: 4, 'light-honey': 3, 'sample-13-0': 5 },
      {
        'mown-grass': 4,
        'green-peas': 4,
        'sample-1-0': 3,
        'sample-8-0': 5,
        moss: 4,
        'sample-13-0': 3,
      },
      { 'mown-grass': 3, jasmine: 5, 'light-honey': 5, 'sample-8-0': 3, moss: 5 },
    ],
  }),
  tasting({
    id: 4,
    name: 'Silver Needle',
    type: 4,
    producer: 'Fuding',
    date: '2026-11-29',
    rating: 4,
    design: 'lotus',
    infusions: [
      {
        'sample-1-7': 4,
        'sample-2-10': 5,
        'sample-3-7': 4,
        'light-honey': 5,
        almond: 3,
        'sample-12-0': 5,
      },
      { 'sample-1-7': 3, 'sample-2-10': 4, 'sample-3-7': 5, vanilla: 4, almond: 5 },
    ],
  }),
  tasting({
    id: 5,
    name: 'Wuyi Shui Xian · Old Bush Narcissus',
    type: 1,
    producer: 'Huiyuan Valley',
    date: '2026-11-23',
    rating: 3,
    design: 'ripple',
    infusions: [
      {
        osmanthus: 3,
        'dried-apricots': 5,
        'dark-honey': 4,
        'roasted-chestnut': 5,
        sandal: 4,
        'sample-12-1': 5,
      },
      {
        'sample-2-8': 5,
        'dried-apricots': 4,
        'dark-honey': 5,
        'roasted-chestnut': 4,
        malt: 3,
        cinnamon: 4,
        'wet-wood': 4,
        'sample-12-1': 4,
      },
      {
        'sample-2-8': 4,
        date: 3,
        caramel: 4,
        'roasted-chestnut': 3,
        malt: 4,
        sandal: 5,
        'sample-14-2': 4,
      },
      { osmanthus: 4, date: 4, 'dark-honey': 3, malt: 5, 'sample-12-1': 3, 'sample-14-2': 3 },
    ],
  }),
  tasting({
    id: 6,
    name: 'Red Jade',
    type: 2,
    producer: '',
    date: '2026-11-19',
    rating: null,
    design: 'brush',
    infusions: [{ 'sample-1-0': 4, rose: 5, 'light-honey': 5, cinnamon: 4, eucalyptus: 3 }],
  }),
];
const vocabulary = new Map(
  results.flatMap((row) => row.choices.map((chip) => [chip.id, chip] as const)),
);
export const album: TimelineData = {
  results,
  total: results.length,
  aromas: [...vocabulary.values()],
};

export function matchesFilters({ tea, choices, rating, started_at }: Entry, query: Filters) {
  const date = started_at.slice(0, 10);
  return (
    (!query.name || tea.name.toLowerCase().includes(query.name.toLowerCase())) &&
    (!query.producer || tea.producer.toLowerCase().includes(query.producer.toLowerCase())) &&
    (!query.type || String(tea.type) === query.type) &&
    (!query.aroma || choices.some((c) => c.id === query.aroma)) &&
    (!query.start || date >= query.start) &&
    (!query.end || date <= query.end) &&
    (!query.rating || String(rating) === query.rating)
  );
}
