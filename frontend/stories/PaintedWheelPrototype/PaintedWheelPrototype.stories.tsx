// Disposable study. How much of each medium can carry into the wheel while the labels stay legible?
// The illustrative marks, including the script, are original digital studies, not transcriptions.
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Study } from '@stories/PaintedWheelPrototype/Study';

const meta = {
  title: 'Tea views/Painted wheel',
  id: 'pages-prototypes-painted-wheel',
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
          'The moon and a flowering branch meet on woven silk. The weave warms every color, softening the divisions between families. [Ma Yuan · Viewing plum blossoms by moonlight](https://www.metmuseum.org/art/collection/search/44638)',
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
          'A jade glaze pools at the foot and turns translucent near the lip. The continuous surface brings the colors closer together. [Longquan tea bowl](https://www.metmuseum.org/art/collection/search/48373)',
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
          'Gold and silver fern shapes sit under loose brush marks. The open spacing leaves individual aromas in the list. [Hon’ami Kōetsu · Waka poem](https://www.metmuseum.org/art/collection/search/845139)',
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
          'Separate impressions of green and blue frame a kingfisher and lotus. Unprinted gaps make the families easy to follow but narrow the color blocks. [Ten Bamboo Studio Manual](https://www.metmuseum.org/art/collection/search/63372)',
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
          'A peeled orange and two dried persimmons echo the transparent outer washes. The central ribbon leaves less space for long group names. [Kubo Shunman · Oranges and Dried Persimmons](https://www.metmuseum.org/art/collection/search/54727)',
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
          'Layers of mist run through ink hills toward the outer bands. The softer edges make closely related groups more subtle. [Mi Youren · Cloudy Mountains](https://www.metmuseum.org/art/collection/search/40007)',
      },
    },
  },
};
export const Morning: Story = {
  name: '06b · Cloudy mountains · Morning light',
  args: { finish: 'morning' },
};
export const G: Story = {
  name: '07 · Autumn moon',
  args: { finish: 'moon' },
  parameters: {
    docs: {
      description: {
        story:
          'An oxidized moon and autumn grasses share a burnished gold field. The inner family ring gives groups more room and puts the aromas in the list. [Sōtatsu studio · Moon and Autumn Grasses](https://www.metmuseum.org/art/collection/search/48923)',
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
          'Fine reserves of ivory thread through dyed leaves and the bands of color. Their crisp separation creates a stronger rhythm than in the other studies. [Textile Strip with Leaves](https://www.metmuseum.org/art/collection/search/74548)',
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
          'Three loosely spaced lines of decorative brushwork float on fibrous paper. The narrow family band carries most of the color. [Sen no Rikyū · Letter about Sake](https://www.metmuseum.org/art/collection/search/830711)',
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
          'An iron-brown bridge sits under warm white glaze. A broken rim and scattered pinholes give the edge more visual weight. [Shino bowl · Bridge of the Gods](https://www.metmuseum.org/art/collection/search/53002)',
      },
    },
  },
};
