// Revision 1. Compare three ways to add aromas to the same infusion on a phone.
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { MobileWheel } from '@stories/MobileWheelPrototype/MobileWheel';

const meta = {
  title: 'Tea views/Mobile wheel',
  component: MobileWheel,
  parameters: { layout: 'fullscreen', controls: { disable: true } },
} satisfies Meta<typeof MobileWheel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const A: Story = { name: 'A · Turning quarter', args: { mode: 'quarter' } };
export const B: Story = { name: 'B · Family circle', args: { mode: 'circle' } };
export const C: Story = { name: 'C · Aroma finder', args: { mode: 'finder' } };
