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
  args: { wheel: 'ripple', selected: sampleSelection, time: 0, radians: 0 },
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
    const jasmine = await canvas.findByRole('button', { name: 'Jasmine' });
    await expect(jasmine).toHaveAttribute('aria-pressed', 'true');
    jasmine.focus();
    await userEvent.keyboard('{Enter}');
    await expect(jasmine).toHaveAttribute('aria-pressed', 'false');
    await userEvent.keyboard(' ');
    await expect(jasmine).toHaveAttribute('aria-pressed', 'true');
  },
};
export const Profile: Story = { args: { wheel: 'citrus', time: stops.profile, selected: [] } };
export const Evolution: Story = {
  args: { wheel: 'cloudy-mountains', time: stops.tower, radians: (75 * Math.PI) / 180 },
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
