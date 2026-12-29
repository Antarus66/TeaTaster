// Selected prototype B, revision 1. Both views use the same tasting picks.
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Studio } from '@stories/CloudStudiesPrototype/Studio';

const meta = {
  title: 'Tea views/Cloud studies',
  id: 'pages-prototypes-cloud-studies',
  component: Studio,
  args: { initialView: 'both' },
  render: (args) => <Studio key={args.initialView} {...args} />,
  parameters: { layout: 'fullscreen', controls: { disable: true } },
} satisfies Meta<typeof Studio>;
export default meta;
type Story = StoryObj<typeof meta>;
export const B: Story = { name: 'B · Sea of mist' };
