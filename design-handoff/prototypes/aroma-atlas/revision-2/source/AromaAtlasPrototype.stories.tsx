// Disposable Explore comparison, revision 2. No draft, catalog or session writes.
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Study } from '@stories/AromaAtlasPrototype/Study';

const meta = {
  title: 'Pages/Prototypes/Aroma atlas',
  component: Study,
  args: { initial: 'wheel' },
  argTypes: {
    initial: { control: 'radio', options: ['wheel', 'profile', 'tower'] },
    plate: { control: false },
  },
  render: (args) => <Study key={args.plate + String(args.initial)} {...args} />,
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
