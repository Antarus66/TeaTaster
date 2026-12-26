// Explore r2. Use the local pinned fixture, never a network or draft provider.
// IDs below are seed slugs. The historical Storybook fixture aliases some of them.
import { AromaTree, layout } from '@/shared/models/wheel';
import type { Intensity } from '@/shared/types/tasting';
import type { ProfileGroup } from '@/shared/types/profile';
import { profileFixtures, profileTree } from '@stories/profile/profileFixtures';
import { selected } from '@stories/review/historicalWheel';

export type Plate = 'A' | 'D' | 'F' | 'G' | 'H' | 'I';
export type Note = { id: string; label: string; wash: string };
export type Family = {
  id: number;
  name: string;
  ink: string;
  wash: string;
  notes: Note[];
  motif: number;
};
export const editions = {
  A: ['Lotus folio', 'Аркуш лотоса'],
  D: ['Mountain fan', 'Гірське віяло'],
  F: ['Ink currents', 'Течії туші'],
  G: ['Celadon seals', 'Селадонові печатки'],
  H: ['Lunar almanac', 'Місячний календар'],
  I: ['Bamboo crown', 'Бамбуковий вінець'],
};

// Independent display groupings and illustration washes. Ten seeds to a 30° family.
// The source tree (including its original parents and colours) is never mutated.
const order: [string, string, number, string, string, string][] = [
  [
    'Green',
    'Зелень',
    0,
    '#506839',
    '#afbf87',
    'bamboo straw mown-grass fresh-herbs green-peas zucchini pumpkin boiled-peas sun-dried-tomato vegetable-grill',
  ],
  [
    'Blossom',
    'Квіти',
    2,
    '#8b4857',
    '#d2a3ae',
    'field-bouquet clover dandelion jasmine elderflower linden lilac osmanthus rose dog-rose',
  ],
  [
    'Fruit',
    'Фрукти',
    3,
    '#946118',
    '#e3bd6e',
    'bergamot lime-fruit lemon tropical-fruits watermelon pear apple alicha cherry fruit-stone',
  ],
  [
    'Berry & wine',
    'Ягоди й вино',
    4,
    '#894552',
    '#cf8791',
    'dogwood rowan guelder-rose cranberries currant raspberry gooseberry wine madeira cognac',
  ],
  [
    'Nectar',
    'Нектар',
    5,
    '#93561d',
    '#dbac67',
    'prunes dried-apricots raisin date fig light-honey dark-honey caramel salted-caramel burnt-sugar',
  ],
  [
    'Cream',
    'Вершки',
    5,
    '#945739',
    '#e1b695',
    'vanilla ice-cream cream butter boiled-milk ran-over-milk rice-porridge sponge-cake milk_chocolate dark_chocolate',
  ],
  [
    'Spice',
    'Прянощі',
    6,
    '#8b3932',
    '#ca8171',
    'coffee pepper cinnamon muscat cardamom Bay-leaf camphor menthol tobacco malt',
  ],
  [
    'Nuts & grain',
    'Зерно й горіхи',
    8,
    '#735117',
    '#ceac72',
    'brown-bread bread-crust sunflower-seeds pumpkin-seeds roasted-sesame-seeds roasted-chestnut almond hazelnut pine-nut Walnut',
  ],
  [
    'Wood',
    'Дерево',
    9,
    '#594337',
    '#af927c',
    'nut-peel oak-barrel heated-wood sandal fresh-log wet-wood steamed-bath eucalyptus needle resin',
  ],
  [
    'Earth',
    'Земля',
    10,
    '#555747',
    '#a6ab8e',
    'leaves mushrooms moss raw-earth sand dust fireplace ash coal lime',
  ],
  [
    'Air & sea',
    'Небо й море',
    11,
    '#365e70',
    '#8daeb9',
    'paper forest-fog field-fog wind snow-peak wet-asphalt metal salt algae fish',
  ],
  [
    'Other',
    'Інші',
    1,
    '#65566a',
    '#aea0ac',
    'fermentation mildew barn skin machine-oil rubber tar alcohol meds soap',
  ],
];

const { outer, taste, character } = layout(profileTree);
const byId = new Map(outer.map((n) => [n.id, n]));
const batches = order.map(([en, ua, motif, ink, wash, ids]) => {
  const aromas = ids.split(' ').map((key) => {
    const alias = selected.indexOf(key);
    const id = alias < 0 ? key.replaceAll('_', ' ') : String(alias);
    const node = byId.get(id);

    if (!node) throw new Error('Unresolved aroma ' + key);

    return { ...node.raw, color: wash };
  });

  if (aromas.length !== 10) throw new Error('Expected ten anchors for ' + en);

  return { en, ua, motif, ink, wash, aromas };
});
const entries = batches.flatMap((f) =>
  f.aromas.map((n) => ({ ...n, en: caption(n.id, n.en, n.ua, false) })),
);

if (entries.length !== outer.length || new Set(entries.map((n) => n.id)).size !== outer.length) {
  throw new Error('The atlas needs one slot per aroma');
}

// The first family straddles north. Rotate the projected model by five 3° slots.
const inner = profileTree.raw.children?.filter((node) => node.ring) ?? [];
export const studyTree = new AromaTree({
  color: profileTree.getColor(),
  children: [...entries.slice(5), ...entries.slice(0, 5), ...inner],
});

function caption(id: string, en: string, ua: string, uk: boolean) {
  if (uk) return ua;

  if (id === 'lime-fruit') return en + ' · fruit';

  if (id === 'lime') return en + ' · mineral';

  return en;
}

export function vocabulary(uk: boolean) {
  const families: Family[] = batches.map(({ en, ua, motif, ink, wash, aromas }, id) => ({
    id,
    name: uk ? ua : en,
    ink,
    wash,
    motif,
    notes: aromas.map((node) => ({
      id: node.id,
      label: caption(node.id, node.en, node.ua, uk),
      wash,
    })),
  }));
  function list(items: typeof taste, wash: string) {
    return items.map((n) => ({ id: n.id, label: n.label(uk ? 'ua' : 'en'), wash }));
  }
  return { families, taste: list(taste, '#e3cda5'), character: list(character, '#bdd0c7') };
}

// Six existing Spring Mist infusions. Scores are illustrative. Null intentionally
// leaves a pick unrated so a display radius of four never creates a stored four.
const scores: (Intensity | null)[][] = [
  [3, 4, 5, 3, 2, 4],
  [2, 4, 5, 3, 4, 3, null, 2],
  [5, 4, 3, 4, 2, null, 3, 5],
  [3, 5, 4, 4, 4, 2, 3, 5],
  [2, 5, 3, 4, 4, 3, 2],
  [3, 4, 5, 3, 1],
];
export const sample: ProfileGroup[] = profileFixtures.spring.groups.map((group, i) => {
  const intensities: Record<string, Intensity> = {};
  group.picks
    .filter((id) => byId.has(id))
    .forEach((id, j) => {
      const score = scores[i][j];

      if (score) intensities[id] = score;
    });
  return { ...group, intensities };
});
export type Vocabulary = ReturnType<typeof vocabulary>;
