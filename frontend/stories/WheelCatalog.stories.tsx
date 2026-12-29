import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Library } from '@stories/wheelCatalog/Library';

const meta = {
  title: 'Pages/Wheel catalog',
  component: Library,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Library>;

export default meta;
type Story = StoryObj<typeof meta>;
export const ReadingPane: Story = { name: 'Reading pane' };
