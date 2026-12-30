import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { SampleWheel, sampleNotes } from '@/design-system/organisms/SampleWheel/SampleWheel';
import { stops } from '@/design-system/profile/projection/projection';

const meta = {
  title: 'Organisms/Aroma circle/Sample wheel',
  component: SampleWheel,
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 420, margin: 'auto' }}>
        <Story />
      </div>
    ),
  ],
  args: { wheel: 'ripple', selected: sampleNotes.map((note) => note.id), time: 0 },
} satisfies Meta<typeof SampleWheel>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Wheel: Story = {};
export const Profile: Story = { args: { wheel: 'citrus', time: stops.profile, selected: [] } };
export const Evolution: Story = {
  args: { wheel: 'cloudy-mountains', time: stops.tower },
  globals: { viewport: { value: 'phone' }, locale: 'ua' },
};

export const Unavailable: Story = {
  beforeEach: () => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = () => null;
    return () => {
      HTMLCanvasElement.prototype.getContext = original;
    };
  },
};

export const ShinoWheel: Story = { args: { wheel: 'shino' } };
export const ShinoProfile: Story = { args: { wheel: 'shino', time: stops.profile } };
export const ShinoEvolution: Story = { args: { wheel: 'shino', time: stops.tower } };
