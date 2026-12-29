// Disposable study. D keeps the type, color and index from A with a tea leaf and ink rim.
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Sheet } from '@stories/PaperWheelPrototype/Sheet';

const meta = {
  title: 'Tea views/Paper wheel',
  id: 'pages-prototypes-paper-wheel',
  component: Sheet,
  parameters: { layout: 'fullscreen' },
  argTypes: { plate: { control: false } },
  render: ({ plate }) => <Sheet key={plate} plate={plate} />,
} satisfies Meta<typeof Sheet>;
export default meta;
type Story = StoryObj<typeof meta>;
export const A: Story = { name: 'A · Silk register', args: { plate: 'silk' } };
export const B: Story = { name: 'B · Wooden pointer', args: { plate: 'pointer' } };
export const C: Story = { name: 'C · Turning lens', args: { plate: 'lens' } };
export const D: Story = { name: 'D · Tea leaf', args: { plate: 'leaf' } };
