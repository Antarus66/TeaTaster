// Disposable Explore r1. How should the same controls feel during one tasting?
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Study } from '@stories/DesignStudyPrototype/Study';

const meta = {
  title: 'Pages/Prototypes/Design system',
  component: Study,
  parameters: { layout: 'fullscreen' },
  args: { view: 'tasting' },
  argTypes: {
    view: { control: 'radio', options: ['tasting', 'system'] },
    direction: { control: false },
  },
  render: (args) => <Study key={args.direction + args.view} {...args} />,
} satisfies Meta<typeof Study>;
export default meta;
type Story = StoryObj<typeof meta>;

export const A: Story = { name: 'A · Tea Journal', args: { direction: 'A' } };
export const B: Story = { name: 'B · Japanese Porcelain', args: { direction: 'B' } };
export const C: Story = { name: 'C · Contemporary Tea House', args: { direction: 'C' } };
