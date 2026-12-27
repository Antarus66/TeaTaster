import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';

import { Registration } from '@/features/account/components/Registration/Registration';

const meta = {
  title: 'Account/Registration',
  component: Registration,
  parameters: { layout: 'fullscreen' },
  args: {
    mode: 'registration',
    stage: 'unchecked',
    version: '1.0.0',
    onAgree: () => {},
    onRetry: () => {},
    onLeave: () => {},
  },
} satisfies Meta<typeof Registration>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Unchecked: Story = {};
export const Checked: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const check = canvas.getByRole('checkbox');
    const [create] = canvas.getAllByRole('button');
    await expect(create).toBeDisabled();
    check.focus();
    await userEvent.keyboard('[Space]');
    await expect(check).toBeChecked();
    await expect(create).toBeEnabled();
  },
};
export const Stale: Story = { args: { stage: 'stale' } };
export const Unavailable: Story = { args: { stage: 'unavailable' } };
export const Submitted: Story = { args: { stage: 'submitted' } };
export const Renewal: Story = { args: { mode: 'required' } };
export const Notice: Story = { args: { mode: 'notice' } };
