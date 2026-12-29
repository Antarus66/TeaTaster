// Compare three ways to explore all 144 aromas of the independent edition in Storybook.
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Study } from '@stories/IndependentWheelPrototype/Study';

const meta = {
  title: 'Tea views/Independent wheel',
  id: 'pages-prototypes-independent-wheel',
  component: Study,
  parameters: { layout: 'fullscreen' },
  argTypes: { edition: { control: false } },
  render: (args) => <Study key={args.edition} {...args} />,
} satisfies Meta<typeof Study>;
export default meta;
type Story = StoryObj<typeof meta>;
export const A: Story = { name: 'A · Silk spectrum', args: { edition: 'silk' } };
export const B: Story = { name: 'B · Tea garden', args: { edition: 'garden' } };
export const C: Story = { name: 'C · Porcelain', args: { edition: 'porcelain' } };
