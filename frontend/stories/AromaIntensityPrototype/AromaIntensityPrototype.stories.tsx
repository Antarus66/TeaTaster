import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { PickStrength } from '@stories/AromaIntensityPrototype/PickStrength';

const meta = {
  title: 'Tea views/Aroma intensity',
  component: PickStrength,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof PickStrength>;

export default meta;
type Story = StoryObj<typeof meta>;

export const OnPick: Story = {
  name: 'A · Open on every pick',
};
