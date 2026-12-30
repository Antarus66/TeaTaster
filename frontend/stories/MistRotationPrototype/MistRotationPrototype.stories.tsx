// Selected revision 1. Keep export A stable for the Cloudy Mountains 3D catalog link.
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { MistRotation } from '@stories/MistRotationPrototype/MistRotation';

const meta = {
  title: 'Tea views/Mist rotation',
  component: MistRotation,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof MistRotation>;

export default meta;
type Story = StoryObj<typeof meta>;

export const A: Story = { name: 'A · Ink rim' };
