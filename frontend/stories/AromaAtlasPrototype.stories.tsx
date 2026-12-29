// Disposable Explore comparison, revision 2. No draft, catalog or session writes.
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Study } from '@stories/AromaAtlasPrototype/Study';

const meta = {
  title: 'Tea views/Aroma atlas',
  id: 'pages-prototypes-aroma-atlas',
  component: Study,
  args: { initial: 'wheel' },
  argTypes: {
    initial: { control: 'radio', options: ['wheel', 'profile', 'tower'] },
    plate: { control: false },
  },
  render: (args) => (
    <Study key={args.plate + String(args.initial) + String(args.variation)} {...args} />
  ),
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Study>;
export default meta;
type Story = StoryObj<typeof meta>;

export const A: Story = { name: 'A · Lotus folio', args: { plate: 'A' } };
export const F: Story = { name: 'F · Ink currents', args: { plate: 'F' } };
export const D: Story = { name: 'D · Mountain fan', args: { plate: 'D' } };
export const G: Story = { name: 'G · Celadon seals', args: { plate: 'G' } };
export const H: Story = { name: 'H · Lunar almanac', args: { plate: 'H' } };
export const I: Story = { name: 'I · Bamboo crown', args: { plate: 'I' } };

// Evolution study. Compare three 3D interpretations of each of the six plates.
export const A1: Story = {
  name: 'A1 · Open blooms',
  args: { plate: 'A', initial: 'tower', variation: 1 },
};
export const A2: Story = {
  name: 'A2 · Floating leaves',
  args: { plate: 'A', initial: 'tower', variation: 2 },
};
export const A3: Story = {
  name: 'A3 · Silk lantern',
  args: { plate: 'A', initial: 'tower', variation: 3 },
};
export const F1: Story = {
  name: 'F1 · Brush wakes',
  args: { plate: 'F', initial: 'tower', variation: 1 },
};
export const F2: Story = {
  name: 'F2 · Waterfall',
  args: { plate: 'F', initial: 'tower', variation: 2 },
};
export const F3: Story = {
  name: 'F3 · Ripple pools',
  args: { plate: 'F', initial: 'tower', variation: 3 },
};
export const D1: Story = {
  name: 'D1 · Paper folds',
  args: { plate: 'D', initial: 'tower', variation: 1 },
};
export const D2: Story = {
  name: 'D2 · Painted peaks',
  args: { plate: 'D', initial: 'tower', variation: 2 },
};
export const D3: Story = {
  name: 'D3 · Silk tassels',
  args: { plate: 'D', initial: 'tower', variation: 3 },
};
export const G1: Story = {
  name: 'G1 · Tea bowls',
  args: { plate: 'G', initial: 'tower', variation: 1 },
};
export const G2: Story = {
  name: 'G2 · Carved seals',
  args: { plate: 'G', initial: 'tower', variation: 2 },
};
export const G3: Story = {
  name: 'G3 · Glazed vase',
  args: { plate: 'G', initial: 'tower', variation: 3 },
};
export const H1: Story = {
  name: 'H1 · Orrery',
  args: { plate: 'H', initial: 'tower', variation: 1 },
};
export const H2: Story = {
  name: 'H2 · Star globe',
  args: { plate: 'H', initial: 'tower', variation: 2 },
};
export const H3: Story = {
  name: 'H3 · Moon gates',
  args: { plate: 'H', initial: 'tower', variation: 3 },
};
export const I1: Story = {
  name: 'I1 · Bamboo grove',
  args: { plate: 'I', initial: 'tower', variation: 1 },
};
export const I2: Story = {
  name: 'I2 · Bound slips',
  args: { plate: 'I', initial: 'tower', variation: 2 },
};
export const I3: Story = {
  name: 'I3 · Basket weave',
  args: { plate: 'I', initial: 'tower', variation: 3 },
};
