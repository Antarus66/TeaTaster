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
