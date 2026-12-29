// Disposable review of the same nine layouts with a historically informed wash palette.
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { ColorStudy } from '@stories/MinimalistPrototype/color/preview/ColorStudy';
import { botanical } from '@stories/MinimalistPrototype/color/preview/botanical';

const meta = {
  title: 'Tea views/Botanical washes',
  id: 'pages-prototypes-botanical-washes',
  component: ColorStudy,
  render: ({ design }) => <ColorStudy design={design} palette={botanical} />,
  parameters: { layout: 'fullscreen' },
  argTypes: { design: { control: false }, palette: { control: false } },
} satisfies Meta<typeof ColorStudy>;
export default meta;
type Story = StoryObj<typeof meta>;
export const B1: Story = { name: '01 · Chroma', args: { design: 'Chroma' } };
export const B2: Story = { name: '02 · Ripple', args: { design: 'Ripple' } };
export const B3: Story = { name: '03 · Glaze', args: { design: 'Glaze' } };
export const B4: Story = { name: '04 · Mosaic', args: { design: 'Mosaic' } };
export const B5: Story = { name: '05 · Bloom', args: { design: 'Bloom' } };
export const B6: Story = { name: '06 · Layers', args: { design: 'Layers' } };
export const B7: Story = { name: '07 · Terrace', args: { design: 'Terrace' } };
export const B8: Story = { name: '08 · Twist', args: { design: 'Twist' } };
export const B9: Story = { name: '09 · Dusk', args: { design: 'Dusk' } };
