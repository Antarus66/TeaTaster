import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { expect } from 'storybook/test';

import { SampleWheel, sampleSelection } from '@/design-system/organisms/SampleWheel/SampleWheel';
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
  args: { wheel: 'ripple', selected: sampleSelection, time: 0 },
} satisfies Meta<typeof SampleWheel>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Wheel: Story = {
  render: function EditableWheel(args) {
    const [selected, setSelected] = useState(args.selected);
    function toggle(id: string) {
      setSelected((current) =>
        current.includes(id) ? current.filter((value) => value !== id) : [...current, id],
      );
    }

    return <SampleWheel {...args} selected={selected} onPick={toggle} />;
  },
  play: async ({ canvas, userEvent }) => {
    const honey = await canvas.findByRole('button', { name: 'Dark honey' });
    await expect(honey).toHaveAttribute('aria-pressed', 'true');
    honey.focus();
    await userEvent.keyboard('{Enter}');
    await expect(honey).toHaveAttribute('aria-pressed', 'false');
    await userEvent.keyboard(' ');
    await expect(honey).toHaveAttribute('aria-pressed', 'true');
  },
};
export const Profile: Story = { args: { wheel: 'citrus', time: stops.profile } };
export const EmptyProfile: Story = { ...Profile, args: { ...Profile.args, selected: [] } };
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
