import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { MobileWheel } from '@stories/MobileWheelPrototype/MobileWheel';
import { OpeningWheel } from '@stories/OpeningWheelPrototype/OpeningWheel';

const meta = {
  title: 'Tea views/Opening wheel',
  parameters: { layout: 'fullscreen', controls: { disable: true } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Unfold: Story = {
  name: 'Unfold the selected category',
  render: () => <MobileWheel mode={OpeningWheel} />,
};
