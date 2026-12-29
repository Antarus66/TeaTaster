// Disposable study. Compare ten degrees of color, space and hierarchy on the same tea vocabulary.
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Study } from '@stories/QuietWheelPrototype/Study';

const meta = {
  title: 'Tea views/Quiet wheel',
  id: 'pages-prototypes-quiet-wheel',
  component: Study,
  parameters: { layout: 'fullscreen' },
  argTypes: { finish: { control: false } },
  render: ({ finish }) => <Study key={finish} finish={finish} />,
} satisfies Meta<typeof Study>;
export default meta;
type Story = StoryObj<typeof meta>;
export const A: Story = {
  name: '01 · Moonlit silk',
  args: { finish: 'silk' },
  parameters: {
    docs: {
      description: {
        story:
          'A small ink sprig sits off center. Soft color runs all the way through each family. [Ma Yuan · Viewing plum blossoms by moonlight](https://www.metmuseum.org/art/collection/search/44638)',
      },
    },
  },
};
export const B: Story = {
  name: '02 · Longquan',
  args: { finish: 'celadon' },
  parameters: {
    docs: {
      description: {
        story:
          'The color pools around a clear, blue-green well and thins toward the edge. [Longquan tea bowl](https://www.metmuseum.org/art/collection/search/48373)',
      },
    },
  },
};
export const C: Story = {
  name: '03 · Waka',
  args: { finish: 'waka' },
  parameters: {
    docs: {
      description: {
        story:
          'Generous line spacing and one tapered stroke. Choose a subgroup to read the individual aromas. [Hon’ami Kōetsu · Waka poem](https://www.metmuseum.org/art/collection/search/845139)',
      },
    },
  },
};
export const D: Story = {
  name: '04 · Ten Bamboo',
  args: { finish: 'bamboo' },
  parameters: {
    docs: {
      description: {
        story:
          'An unprinted margin separates the muted blocks of color. A few dark leaves mark the center. [Ten Bamboo Studio Manual](https://www.metmuseum.org/art/collection/search/63372)',
      },
    },
  },
};
export const E: Story = {
  name: '05 · Citrus',
  args: { finish: 'citrus' },
  parameters: {
    docs: {
      description: {
        story:
          'Warm transparent washes and a single ochre fruit. The family names sit between two rows of text. [Kubo Shunman · Oranges and Dried Persimmons](https://www.metmuseum.org/art/collection/search/54727)',
      },
    },
  },
};
export const F: Story = {
  name: '06 · Cloudy mountains',
  args: { finish: 'mist' },
  parameters: {
    docs: {
      description: {
        story:
          'Two soft ridgelines sit low in the well. Each trail of color fades into the paper. [Mi Youren · Cloudy Mountains](https://www.metmuseum.org/art/collection/search/40007)',
      },
    },
  },
};
export const G: Story = {
  name: '07 · Autumn moon',
  args: { finish: 'moon' },
  parameters: {
    docs: {
      description: {
        story:
          'One pale moon and a wide unprinted field. Forty-four groups are easy to scan, with aromas in the list. [Sōtatsu studio · Moon and Autumn Grasses](https://www.metmuseum.org/art/collection/search/48923)',
      },
    },
  },
};
export const H: Story = {
  name: '08 · Dyed silk',
  args: { finish: 'resist' },
  parameters: {
    docs: {
      description: {
        story:
          'The cloth shows through narrow unprinted bands. Concentrated color is kept close to the family names. [Textile Strip with Leaves](https://www.metmuseum.org/art/collection/search/74548)',
      },
    },
  },
};
export const I: Story = {
  name: '09 · Tea letter',
  args: { finish: 'letter' },
  parameters: {
    docs: {
      description: {
        story:
          'A narrow wash holds the family names. The aromas sit in open rows on warm paper. [Sen no Rikyū · Letter about Sake](https://www.metmuseum.org/art/collection/search/830711)',
      },
    },
  },
};
export const J: Story = {
  name: '10 · Shino',
  args: { finish: 'shino' },
  parameters: {
    docs: {
      description: {
        story:
          'An uneven iron-brown line around milky washes recalls the lip of a tea bowl. [Shino bowl · Bridge of the Gods](https://www.metmuseum.org/art/collection/search/53002)',
      },
    },
  },
};
