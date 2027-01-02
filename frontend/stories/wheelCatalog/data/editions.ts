import { designs, type DesignId } from '@/design-system/wheels';
import { fineLineWheels } from '@stories/profile/trace';
import { layout } from '@/shared/models/wheel';
import { editionSample } from '@stories/tasting/wheelCatalog';
import { ordered, type Examples, type Story, type Row } from '@stories/wheelCatalog/data/model';
import { plates, studies } from '@stories/wheelCatalog/data/studies';

function trio(wheel: Story, profile: Story, tower: Story) {
  return { wheel, profile, tower };
}

const scene = 'organisms-profile-scene--';
const shino = 'pages-prototypes-shino--';
const live = 'pages-live-tasting--';

function illustrated(
  name: string,
  original: ReturnType<typeof trio>,
  variants: Examples['variants'],
  historical?: ReturnType<typeof trio>,
): Examples {
  const current = `pages-review--current-${name}` as const;
  function versions(view: keyof typeof original) {
    const pinned: Record<string, Story> = {};

    if (historical) pinned['TeaRoom · 120 + 22'] = historical[view];

    return { ...pinned, ProfileScene: original[view], ...variants?.[view] };
  }
  return {
    interactive: true,
    stories: trio(current, `${current}-profile`, `${current}-tower`),
    variants: { wheel: versions('wheel'), profile: versions('profile'), tower: versions('tower') },
  };
}

const hasCloudStudies =
  Object.keys(import.meta.glob('../../CloudStudiesPrototype/*.stories.tsx')).length > 0;

const inkPlates = plates('f', ['Brush wakes', 'Waterfall', 'Ripple pools'], 'print:f');
const lotusPlates = plates('a', ['Open blooms', 'Floating leaves', 'Silk lantern'], 'print:a');
const examples = {
  brush: illustrated(
    'ink',
    trio(`${scene}ink-currents`, `${scene}watercolor`, `${scene}brush-wakes`),
    {
      ...inkPlates,
      wheel: {
        ...inkPlates.wheel,
        'Flowing labels': 'pages-live-tasting--flowing-labels',
        'Aroma circle': 'organisms-aroma-circle-ink-currents--flowing-labels',
      },
    },
  ),
  folds: illustrated(
    'fan',
    trio(`${scene}mountain-fan`, `${scene}mountain-fan-transition`, `${scene}paper-folds`),
    plates('d', ['Paper folds', 'Painted peaks', 'Silk tassels'], 'print:d'),
  ),
  ripple: illustrated(
    'ripple',
    trio(`${scene}ripple-wheel`, `${scene}ripple-overlay`, `${scene}ripple-evolution`),
    {
      tower: {
        'Atlas III · F3': 'pages-prototypes-aroma-atlas--f-3',
        'Beaded fall': 'organisms-profile-scene--beaded-fall',
      },
    },
  ),
  lotus: illustrated(
    'lotus',
    trio(`${scene}lotus-folio`, `${scene}petals`, `${scene}open-blooms`),
    {
      wheel: { ...lotusPlates.wheel, 'Veined paper': `${scene}veined-paper&args=view:wheel` },
      profile: { ...lotusPlates.profile, 'Veined paper': `${scene}veined-paper&args=view:profile` },
      tower: { ...lotusPlates.tower, 'Veined paper': `${scene}veined-paper&args=view:tower` },
    },
    trio(
      'pages-review--saved-lotus',
      'pages-review--historical-lotus-profile',
      'pages-review--historical-lotus-tower',
    ),
  ),
  citrus: {
    stories: trio(
      `${live}citrus`,
      'templates-citrus--orange-peel-profile',
      'templates-citrus--orange-peel-3-d',
    ),
    variants: {
      wheel: {
        'TeaWheel · Spring Mist': 'pages-review--current-citrus',
        'Quiet wheel': 'pages-prototypes-quiet-wheel--e',
        'Painted wheel': 'pages-prototypes-painted-wheel--e',
      },
      profile: {
        Empty: 'templates-citrus--empty',
        'Individual segments': 'templates-citrus--individual-segments',
        'Mandarin profile': 'templates-citrus--mandarin-profile',
        'Same radius': 'templates-citrus--same-radius',
      },
      tower: {
        'Mesh checkbox': 'templates-citrus--mesh-checkbox',
        'Changing aromas': 'templates-citrus--changing-aromas',
        'Infusion gaps': 'templates-citrus--infusion-gaps',
        'Mandarin phone': 'templates-citrus--mandarin-phone',
        'Segment mesh': 'templates-citrus--segment-mesh',
        Untracked: 'templates-citrus--untracked',
      },
    },
  },
  'cloudy-mountains': {
    interactive: true,
    variants: {
      wheel: {
        'TeaWheel · Spring Mist': 'pages-review--current-cloudy',
        'Quiet wheel': 'pages-prototypes-quiet-wheel--f',
        'Painted wheel': 'pages-prototypes-painted-wheel--f',
        'Morning light': 'pages-prototypes-painted-wheel--morning',
      },
      profile: {
        'Sea of mist': 'organisms-profile-scene--sea-of-mist',
        'Edited mist': 'organisms-profile-scene--edited-mist',
        ...(hasCloudStudies
          ? { 'Cloud studies': 'pages-prototypes-cloud-studies--b&args=initialView:profile' }
          : {}),
      },
      tower: {
        'Sea of mist': 'organisms-profile-scene--sea-of-mist-tower',
        'Edited mist': 'organisms-profile-scene--edited-mist-tower',
        'Ink rim': 'organisms-profile-scene--ink-rim',
        'Ink rim · Rotation study': 'tea-views-mist-rotation--a',
        ...(hasCloudStudies
          ? { 'Cloud studies': 'pages-prototypes-cloud-studies--b&args=initialView:tower' }
          : {}),
      },
    },
    stories: trio(
      `${live}cloudy-mountains`,
      `${scene}cloudy-mountains-profile`,
      `${scene}cloudy-mountains-tower`,
    ),
  },
  minimalist: {
    aliases: ['Flowing hues', 'Minimalist'],
    stories: trio(`${live}flowing-hues`, `${scene}pearl-trails`, `${scene}glaze-ribbons`),
    variants: {
      wheel: {
        'TeaWheel · Spring Mist': 'pages-review--current-glaze',
        'Glaze · Pearl': 'pages-prototypes-glaze--a',
        'Glaze · Confluence': 'pages-prototypes-glaze--b',
        'Glaze · Celadon': 'pages-prototypes-glaze--c',
        'Glaze · Sancai': 'pages-prototypes-glaze--d',
        'Glaze · Confluence · Ink pool': 'pages-prototypes-glaze--e',
        'Glaze · Confluence · White glaze': 'pages-prototypes-glaze--f',
        'Glaze · Confluence · Cup base': 'pages-prototypes-glaze--g',
        'Glaze · Confluence · All aromas': 'pages-prototypes-glaze--h',
        'Glaze · Confluence · Fruit selection': 'pages-prototypes-glaze--i',
        'Glaze · Confluence · Flowing hues': 'pages-prototypes-glaze--j',
        'Flowing hues': 'organisms-aroma-circle-flowing-hues--overview',
      },
      profile: {
        'Pearl trails': `${live}pearl-trails`,
        'Flowing hues': `${scene}flowing-hues-profile`,
      },
      tower: {
        'Glaze ribbons': `${live}glaze-ribbons`,
        'Flowing hues': `${scene}flowing-hues-tower`,
      },
    },
  },
  shino: {
    aliases: ['Dian Hong · Honey and malt'],
    stories: trio(
      'tea-views-dian-hong--a&args=wheel:shino;initial:wheel',
      'tea-views-dian-hong--a&args=wheel:shino;initial:profile',
      'tea-views-dian-hong--a&args=wheel:shino;initial:tower',
    ),
    variants: {
      wheel: {
        'Mobile · Turning quarter': 'tea-views-mobile-wheel--a',
        'Turning quarter · A1 · Wide corner': 'tea-views-turning-quarter--a-1',
        'Turning quarter · A2 · Aroma rim': 'tea-views-turning-quarter--a-2',
        'Turning quarter · A3 · Nested wheels': 'tea-views-turning-quarter--a-3',
        'Opening wheel · Unfold the selected category': 'tea-views-opening-wheel--unfold',
        'Mobile · Family circle': 'tea-views-mobile-wheel--b',
        'Mobile · Aroma finder': 'tea-views-mobile-wheel--c',
        Original: `${live}shino`,
        'TeaWheel · Spring Mist': 'pages-review--current-shino',
        'Quiet wheel': 'pages-prototypes-quiet-wheel--j',
        'Painted wheel': 'pages-prototypes-painted-wheel--j',
      },
      profile: {
        Original: `${scene}shino-profile`,
        'Crackle glaze': `${shino}g`,
        'Exposed clay': `${shino}c`,
        'Iron bridge': `${shino}b`,
        'Painted petals': `${shino}i`,
        'Mineral wash': 'tea-views-shino-petal-glaze--a',
        'Pooled glaze': `${shino}a`,
      },
      tower: {
        Original: `${scene}shino-tower`,
        'Kiln freckles': 'organisms-profile-scene--kiln-freckles',
        'Iron seam': 'organisms-profile-scene--iron-seam',
        'Contour · Soft shoulders': 'tea-views-shino-contours--b',
        'Open cup': 'organisms-profile-scene--shino-open-cup',
        'Open cup · Turning': 'organisms-profile-scene--shino-turning',
        'Open cup · Single note': 'organisms-profile-scene--shino-one-note',
        'Milk stone': 'tea-views-shino-solid--a',
        'Fluted blossom': 'tea-views-shino-solid--b',
        'Iron facets': 'tea-views-shino-solid--c',
        'Crackle glaze': `${shino}h`,
        'Exposed clay': `${shino}f`,
        'Iron bridge': `${shino}e`,
        'Painted petals': `${shino}j`,
        'Pooled glaze': `${shino}d`,
      },
    },
  },
  classic: {
    stories: trio(`${live}spring-wheel`, `${live}spring-profile`, `${live}spring-tower`),
    variants: {
      wheel: {
        'Contemporary Tea House': 'pages-prototypes-design-system--c',
        'Japanese Porcelain': 'pages-prototypes-design-system--b',
        'Tea Journal I': 'pages-prototypes-design-system--a',
        'Tea Journal II': 'pages-prototypes-tea-journal--tasting',
        'Intensity on every pick': 'pages-live-tasting--intensity-on-pick',
        'Track strength': 'pages-live-tasting--track-strength',
      },
      profile: { 'Tea Journal': 'pages-prototypes-tea-journal--profile' },
    },
  },
} satisfies Readonly<Record<DesignId, Examples>>;

const revisedAromas = {
  shino: 'tea-views-revised-aromas--shino',
  'cloudy-mountains': 'tea-views-revised-aromas--cloudy-mountains',
  citrus: 'tea-views-revised-aromas--citrus',
  minimalist: 'tea-views-revised-aromas--glazed-cup',
  brush: 'tea-views-revised-aromas--ink-currents',
  lotus: 'tea-views-revised-aromas--lotus-folio',
  folds: 'tea-views-revised-aromas--mountain-fan',
  ripple: 'tea-views-revised-aromas--ripple-pools',
} satisfies Record<Exclude<DesignId, 'classic'>, Story>;

function dianHong(style: DesignId, view: 'wheel' | 'profile' | 'tower'): Record<string, Story> {
  if (style !== 'cloudy-mountains') return {};

  const args = '&args=wheel:' + style + ';initial:' + view;
  return {
    'Dian Hong · Honey and malt': `tea-views-dian-hong--a${args}`,
  };
}

function landing(style: DesignId, view: 'wheel' | 'profile' | 'tower'): Record<string, Story> {
  const target = { wheel: 'guest', profile: 'guest-profile', tower: 'guest-evolution' } as const;
  const links: Record<string, Story> = {};

  if (style === 'ripple' || style === 'citrus' || style === 'shino') {
    links['Guest landing'] = `pages-history--${target[view]}`;
  }

  return links;
}

const editions = designs.map(({ style, name }): Row => {
  const { edition, tree } = editionSample(style);
  const { outer, taste, character } = layout(tree);
  const rings = taste.length + character.length;
  const collection = edition.composition;
  const source = collection + ' · ' + outer.length + (rings ? ' + ' + rings : '');
  const example: Examples = examples[style];
  const variants = example.variants ?? {};
  const hasLines = fineLineWheels.some((wheel) => wheel === style);
  const tower = hasLines
    ? {
        ...variants.tower,
        'Fine lines': `pages-review--fine-lines&args=initialWheel:${style}` as const,
      }
    : variants.tower;
  return {
    ...example,
    variants: {
      ...variants,
      tower: { ...tower, ...landing(style, 'tower'), ...dianHong(style, 'tower') },
      profile: {
        ...variants.profile,
        ...landing(style, 'profile'),
        ...dianHong(style, 'profile'),
        'Infusion side column': `pages-review--profile-infusion-column&args=initialWheel:${style}`,
      },
      wheel:
        style === 'classic'
          ? variants.wheel
          : {
              ...variants.wheel,
              'Revised aromas · 128': revisedAromas[style],
              ...dianHong(style, 'wheel'),
              ...landing(style, 'wheel'),
            },
    },
    id: style,
    name,
    stage: 'edition',
    collection,
    source,
  };
});

export const library = ordered([
  ...editions,
  ...studies.map((row) => ({ ...row, id: 'study-' + row.name })),
]);
