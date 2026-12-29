// A separate review of nine fully colored arrangements of the independent spectrum.
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { ColorStudy } from '@stories/MinimalistPrototype/color/preview/ColorStudy';

const meta = {
  title: 'Tea views/Minimalist in color',
  id: 'pages-prototypes-minimalist-in-color',
  component: ColorStudy,
  parameters: { layout: 'fullscreen' },
  argTypes: { design: { control: false }, palette: { control: false } },
} satisfies Meta<typeof ColorStudy>;
export default meta;
type Story = StoryObj<typeof meta>;
export const C1: Story = { name: '01 · Chroma', args: { design: 'Chroma' } };
export const C2: Story = { name: '02 · Ripple', args: { design: 'Ripple' } };
export const C3: Story = { name: '03 · Glaze', args: { design: 'Glaze' } };
export const C4: Story = { name: '04 · Mosaic', args: { design: 'Mosaic' } };
export const C5: Story = { name: '05 · Bloom', args: { design: 'Bloom' } };
export const C6: Story = { name: '06 · Layers', args: { design: 'Layers' } };
export const C7: Story = { name: '07 · Terrace', args: { design: 'Terrace' } };
export const C8: Story = { name: '08 · Twist', args: { design: 'Twist' } };
export const C9: Story = { name: '09 · Dusk', args: { design: 'Dusk' } };
