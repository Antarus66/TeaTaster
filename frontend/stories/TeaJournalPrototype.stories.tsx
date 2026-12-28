// Explore A, round 2. Compare the same components with the same local data.
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Journal } from '@stories/TeaJournalPrototype/Journal';

const meta = {
  title: 'Pages/Prototypes/Tea Journal',
  component: Journal,
  parameters: { layout: 'fullscreen' },
  argTypes: {
    chapter: { control: false },
    edition: { control: 'radio', options: ['original', 'botanical', 'wash'] },
  },
  args: { edition: 'botanical' },
  render: (args) => <Journal key={args.chapter + args.edition} {...args} />,
} satisfies Meta<typeof Journal>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Foundations: Story = { name: '01 · Foundations', args: { chapter: 0 } };
export const Controls: Story = { name: '02 · Actions and fields', args: { chapter: 1 } };
export const Tasting: Story = { name: '03 · Live tasting', args: { chapter: 2 } };
export const Infusions: Story = { name: '04 · Infusions and strength', args: { chapter: 3 } };
export const Collection: Story = { name: '05 · Tea collection', args: { chapter: 4 } };
export const History: Story = { name: '06 · Tasting history', args: { chapter: 5 } };
export const Profile: Story = { name: '07 · Aroma profile', args: { chapter: 6 } };
export const Overlays: Story = { name: '08 · Navigation and dialogs', args: { chapter: 7 } };
