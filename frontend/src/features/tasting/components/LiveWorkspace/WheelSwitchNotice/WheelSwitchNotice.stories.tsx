import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn } from 'storybook/test';

import { tokens } from '@/design-system/tokens';
import { WheelSwitchNotice } from '@/features/tasting/components/LiveWorkspace/WheelSwitchNotice/WheelSwitchNotice';
import { teaCeremony } from '@stories/tasting/LiveFixture';

const edition = { key: 'minimal', name: 'Glazed Cup', style: 'minimalist', artwork_version: 1 };
const current = {
  ...teaCeremony,
  wheel: { ...teaCeremony.wheel, edition },
  picks: { 'taste-bitter': [2] },
};
const meta = {
  title: 'Pages/Live tasting/Wheel switch',
  component: WheelSwitchNotice,
  args: {
    removed: { previous: teaCeremony, current, undo: fn() },
    dismiss: fn(),
  },
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <main style={{ minHeight: tokens.size.panel }}>
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof WheelSwitchNotice>;

export default meta;
type Story = StoryObj<typeof meta>;

export const RemovedAromas: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status')).toHaveTextContent('Glazed Cup');
    await expect(canvas.getAllByRole('listitem')).toHaveLength(3);
    const undo = canvas.getByRole('button', { name: /Undo switch|Скасувати зміну|Vrátit změnu/ });
    undo.focus();
    await expect(undo).toHaveFocus();
  },
};

export const Phone: Story = {
  ...RemovedAromas,
  globals: { viewport: { value: 'phone' }, locale: 'ua' },
};

export const Unavailable: Story = {
  args: { removed: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('alert')).toBeVisible();
    await expect(canvas.getAllByRole('button')).toHaveLength(1);
  },
};
