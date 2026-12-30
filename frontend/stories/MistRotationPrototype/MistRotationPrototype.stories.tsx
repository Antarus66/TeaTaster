// Three top-only treatments for the same Sea of mist tower, switchable in Storybook.
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { MistRotation } from '@stories/MistRotationPrototype/MistRotation';

const meta = {
  title: 'Tea views/Mist rotation',
  component: MistRotation,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof MistRotation>;

export default meta;
type Story = StoryObj<typeof meta>;

export const A: Story = { name: 'A · Ink rim', args: { finish: 'ink' } };
export const B: Story = { name: 'B · Soft mist', args: { finish: 'mist' } };
export const C: Story = { name: 'C · Aroma washes', args: { finish: 'wash' } };
