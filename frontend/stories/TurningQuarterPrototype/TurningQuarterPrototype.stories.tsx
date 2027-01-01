// Turning quarter, revision 2. Compare three ways to fill the phone during an infusion.
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { MobileWheel } from '@stories/MobileWheelPrototype/MobileWheel';
import { AromaRim } from '@stories/TurningQuarterPrototype/AromaRim';
import { NestedWheels } from '@stories/TurningQuarterPrototype/NestedWheels';

const meta = {
  title: 'Tea views/Turning quarter',
  parameters: { layout: 'fullscreen', controls: { disable: true } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const A1: Story = {
  name: 'A1 · Wide corner',
  render: () => <MobileWheel mode="expanded" />,
};

export const A2: Story = {
  name: 'A2 · Aroma rim',
  render: () => <MobileWheel mode={AromaRim} />,
};

export const A3: Story = {
  name: 'A3 · Nested wheels',
  render: () => <MobileWheel mode={NestedWheels} />,
};
