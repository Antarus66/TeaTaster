// Compare the published collection across all eight TeaWheel designs.
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { catalog, LiveFixture, liveDraft } from '@stories/tasting/LiveFixture';

type Style = Exclude<keyof typeof catalog.editions, 'classic'>;

function Preview({ style }: { style: Style }) {
  const edition = catalog.editions[style];
  const draft = {
    ...liveDraft,
    id: 'aromas-128-' + style,
    wheel: {
      ...edition,
      alternatives: [],
    },
    picks: {},
    current: 1,
  };
  return <LiveFixture key={style} draft={draft} granted stylesEnabled={false} />;
}

const meta = {
  title: 'Tea views/Revised aromas',
  component: Preview,
  parameters: { layout: 'fullscreen', nextjs: { router: { pathname: '/new-degustation' } } },
} satisfies Meta<typeof Preview>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Shino: Story = { name: 'Shino', args: { style: 'shino' } };
export const CloudyMountains: Story = {
  name: 'Cloudy Mountains',
  args: { style: 'cloudy-mountains' },
};
export const Citrus: Story = { name: 'Citrus', args: { style: 'citrus' } };
export const GlazedCup: Story = { name: 'Glazed Cup', args: { style: 'minimalist' } };
export const InkCurrents: Story = { name: 'Ink currents', args: { style: 'brush' } };
export const LotusFolio: Story = { name: 'Lotus folio', args: { style: 'lotus' } };
export const MountainFan: Story = { name: 'Mountain fan', args: { style: 'folds' } };
export const RipplePools: Story = { name: 'Ripple pools', args: { style: 'ripple' } };
