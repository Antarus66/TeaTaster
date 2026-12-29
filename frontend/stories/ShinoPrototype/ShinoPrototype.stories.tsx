import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Study } from '@stories/ShinoPrototype/Study';

const meta = {
  title: 'Tea views/Shino',
  id: 'pages-prototypes-shino',
  component: Study,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Study>;
export default meta;
type Story = StoryObj<typeof meta>;
export const I: Story = {
  name: '05 · Painted petals · Taste profile',
  args: { material: 'painted', initial: 'profile' },
};
export const J: Story = {
  name: '05 · Painted petals · 3D',
  args: { material: 'painted', initial: 'tower' },
};
export const G: Story = {
  name: '04 · Crackle glaze · Taste profile',
  args: { material: 'crackle', initial: 'profile' },
};
export const H: Story = {
  name: '04 · Crackle glaze · 3D',
  args: { material: 'crackle', initial: 'tower' },
};
export const A: Story = {
  name: '01 · Pooled glaze · Taste profile',
  args: { material: 'glaze', initial: 'profile' },
};
export const D: Story = {
  name: '01 · Pooled glaze · 3D',
  args: { material: 'glaze', initial: 'tower' },
};
export const B: Story = {
  name: '02 · Iron bridge · Taste profile',
  args: { material: 'iron', initial: 'profile' },
};
export const E: Story = {
  name: '02 · Iron bridge · 3D',
  args: { material: 'iron', initial: 'tower' },
};
export const C: Story = {
  name: '03 · Exposed clay · Taste profile',
  args: { material: 'clay', initial: 'profile' },
};
export const F: Story = {
  name: '03 · Exposed clay · 3D',
  args: { material: 'clay', initial: 'tower' },
};
