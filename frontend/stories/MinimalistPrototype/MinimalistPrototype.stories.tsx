// Nine reductions of Silk Spectrum on the same recorded infusion.
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Minimal } from '@stories/MinimalistPrototype/Minimal';

const meta = {
  title: 'Tea views/Minimalist wheel',
  id: 'pages-prototypes-minimalist-wheel',
  component: Minimal,
  parameters: { layout: 'fullscreen' },
  argTypes: { design: { control: false } },
} satisfies Meta<typeof Minimal>;
export default meta;
type Story = StoryObj<typeof meta>;
export const M1: Story = { name: '01 · Hairline', args: { design: 'Hairline' } };
export const M2: Story = { name: '02 · Edge', args: { design: 'Edge' } };
export const M3: Story = { name: '03 · Wash', args: { design: 'Wash' } };
export const M4: Story = { name: '04 · Index', args: { design: 'Index' } };
export const M5: Story = { name: '05 · Fold', args: { design: 'Fold' } };
export const M6: Story = { name: '06 · Orbit', args: { design: 'Orbit' } };
export const M7: Story = { name: '07 · Dots', args: { design: 'Dots' } };
export const M8: Story = { name: '08 · Spokes', args: { design: 'Spokes' } };
export const M9: Story = { name: '09 · Ink', args: { design: 'Ink' } };
