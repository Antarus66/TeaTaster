import type { Study, Story, Print } from '@stories/wheelCatalog/data/model';

const atlas = 'pages-prototypes-aroma-atlas--';
const ink = 'pages-prototypes-ink-wheel--';
const study = 'pages-prototypes-independent-wheel--';
const scene = 'organisms-profile-scene--';

export function plates(letter: string, names: string[], print?: Print) {
  const story = `${atlas}${letter}` as const;
  const towers = Object.fromEntries(names.map((name, i) => [name, `${story}-${i + 1}` as Story]));
  return {
    wheel: print ? { 'Atlas II': story, 'Atlas I': print } : undefined,
    profile: print ? { 'Atlas II': `${story}&args=initial:profile` as const } : undefined,
    tower: { 'Atlas II': `${story}&args=initial:tower` as const, ...towers },
  };
}

function atlasStudy(name: string, letter: string, names: string[]): Study {
  const story = `${atlas}${letter}` as const;
  return {
    name,
    stage: 'study',
    source: 'Atlas II · 120 + 22',
    stories: { wheel: story, profile: `${story}&args=initial:profile`, tower: `${story}-1` },
    variants: plates(letter, names),
  };
}

function firstAtlas(name: string, wheel: Print): Study {
  return { name, stage: 'archive', source: 'Atlas I', stories: { wheel } };
}

export const studies: readonly Study[] = [
  {
    name: 'Tea letter',
    stage: 'study',
    source: 'Painted wheel · 136',
    stories: { wheel: 'pages-prototypes-painted-wheel--i' },
    variants: { wheel: { 'Quiet wheel': 'pages-prototypes-quiet-wheel--i' } },
  },
  {
    name: 'Dyed silk',
    stage: 'study',
    source: 'Painted wheel · 136',
    stories: { wheel: 'pages-prototypes-painted-wheel--h' },
    variants: { wheel: { 'Quiet wheel': 'pages-prototypes-quiet-wheel--h' } },
  },
  {
    name: 'Autumn moon',
    stage: 'study',
    source: 'Painted wheel · 136',
    stories: { wheel: 'pages-prototypes-painted-wheel--g' },
    variants: { wheel: { 'Quiet wheel': 'pages-prototypes-quiet-wheel--g' } },
  },
  {
    name: 'Ten Bamboo',
    stage: 'study',
    source: 'Painted wheel · 136',
    stories: { wheel: 'pages-prototypes-painted-wheel--d' },
    variants: { wheel: { 'Quiet wheel': 'pages-prototypes-quiet-wheel--d' } },
  },
  {
    name: 'Waka',
    stage: 'study',
    source: 'Painted wheel · 136',
    stories: { wheel: 'pages-prototypes-painted-wheel--c' },
    variants: { wheel: { 'Quiet wheel': 'pages-prototypes-quiet-wheel--c' } },
  },
  {
    name: 'Longquan',
    stage: 'study',
    source: 'Painted wheel · 136',
    stories: { wheel: 'pages-prototypes-painted-wheel--b' },
    variants: { wheel: { 'Quiet wheel': 'pages-prototypes-quiet-wheel--b' } },
  },
  {
    name: 'Moonlit silk',
    stage: 'study',
    source: 'Painted wheel · 136',
    stories: { wheel: 'pages-prototypes-painted-wheel--a' },
    variants: { wheel: { 'Quiet wheel': 'pages-prototypes-quiet-wheel--a' } },
  },
  {
    name: 'Minimalist in color',
    stage: 'study',
    source: 'Independent · 144 · Chroma',
    stories: { wheel: 'pages-prototypes-minimalist-in-color--c-1' },
    variants: {
      wheel: {
        Ripple: 'pages-prototypes-minimalist-in-color--c-2',
        Glaze: 'pages-prototypes-minimalist-in-color--c-3',
        Mosaic: 'pages-prototypes-minimalist-in-color--c-4',
        Bloom: 'pages-prototypes-minimalist-in-color--c-5',
        Layers: 'pages-prototypes-minimalist-in-color--c-6',
        Terrace: 'pages-prototypes-minimalist-in-color--c-7',
        Twist: 'pages-prototypes-minimalist-in-color--c-8',
        Dusk: 'pages-prototypes-minimalist-in-color--c-9',
      },
    },
  },
  {
    name: 'Botanical washes',
    stage: 'study',
    source: 'Independent · 144 · Chroma',
    stories: { wheel: 'pages-prototypes-botanical-washes--b-1' },
    variants: {
      wheel: {
        Ripple: 'pages-prototypes-botanical-washes--b-2',
        Glaze: 'pages-prototypes-botanical-washes--b-3',
        Mosaic: 'pages-prototypes-botanical-washes--b-4',
        Bloom: 'pages-prototypes-botanical-washes--b-5',
        Layers: 'pages-prototypes-botanical-washes--b-6',
        Terrace: 'pages-prototypes-botanical-washes--b-7',
        Twist: 'pages-prototypes-botanical-washes--b-8',
        Dusk: 'pages-prototypes-botanical-washes--b-9',
      },
    },
  },
  {
    name: 'Paper wheel',
    stage: 'study',
    source: 'Paper · 136 · Silk register',
    stories: { wheel: 'pages-prototypes-paper-wheel--a' },
    variants: {
      wheel: {
        'Wooden pointer': 'pages-prototypes-paper-wheel--b',
        'Turning lens': 'pages-prototypes-paper-wheel--c',
        'Tea leaf': 'pages-prototypes-paper-wheel--d',
      },
    },
  },
  {
    name: 'Silk spectrum',
    stage: 'study',
    source: 'Independent · 144',
    stories: { wheel: 'pages-prototypes-independent-wheel--a' },
  },
  atlasStudy('Bamboo crown', 'i', ['Bamboo grove', 'Bound slips', 'Basket weave']),
  firstAtlas('Bamboo slips', 'print:c'),
  atlasStudy('Celadon seals', 'g', ['Tea bowls', 'Carved seals', 'Glazed vase']),
  {
    name: 'Ink chart',
    stage: 'study',
    source: 'Tea Room · 120 + 22',
    stories: { wheel: `${ink}b` },
  },
  atlasStudy('Lunar almanac', 'h', ['Orrery', 'Star globe', 'Moon gates']),
  {
    name: 'Minimalist',
    variants: {
      wheel: {
        Hairline: 'pages-prototypes-minimalist-wheel--m-1',
        Edge: 'pages-prototypes-minimalist-wheel--m-2',
        Wash: 'pages-prototypes-minimalist-wheel--m-3',
        Index: 'pages-prototypes-minimalist-wheel--m-4',
        Fold: 'pages-prototypes-minimalist-wheel--m-5',
        Orbit: 'pages-prototypes-minimalist-wheel--m-6',
        Dots: 'pages-prototypes-minimalist-wheel--m-7',
        Spokes: 'pages-prototypes-minimalist-wheel--m-8',
        Ink: 'pages-prototypes-minimalist-wheel--m-9',
      },
    },
    stage: 'archive',
    source: 'Minimalist · 144',
    stories: {
      wheel: `${scene}minimalist`,
      profile: `${scene}minimalist-profile`,
      tower: `${scene}minimalist-tower`,
    },
  },
  {
    name: 'Plum circle',
    stage: 'study',
    source: 'Tea Room · 120 + 22',
    stories: { wheel: `${ink}a` },
  },
  {
    name: 'Porcelain',
    stage: 'study',
    source: 'Independent · 144',
    stories: { wheel: `${study}c` },
  },
  firstAtlas('Porcelain garden', 'print:e'),
  firstAtlas('Star atlas', 'print:b'),
  { name: 'Tea fan', stage: 'study', source: 'Tea Room · 120 + 22', stories: { wheel: `${ink}c` } },
  {
    name: 'Tea garden',
    stage: 'study',
    source: 'Independent · 144',
    stories: { wheel: `${study}b` },
  },
];
