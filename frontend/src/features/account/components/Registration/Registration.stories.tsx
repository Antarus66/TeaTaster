import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useTranslation } from 'react-i18next';
import { expect, userEvent } from 'storybook/test';

import { notice } from '@/shared/models/notices';
import { Registration } from '@/features/account/components/Registration/Registration';

const meta = {
  title: 'Account/Registration',
  component: Registration,
  parameters: { layout: 'fullscreen' },
  render: function Example(args) {
    const { i18n } = useTranslation();
    const version =
      args.stage === 'unavailable' ? undefined : notice('terms', i18n.language)?.version;
    return <Registration {...args} version={version} />;
  },
  args: {
    mode: 'registration',
    stage: 'unchecked',
    onAgree: () => {},
    onRetry: () => {},
    onLeave: () => {},
  },
} satisfies Meta<typeof Registration>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Unchecked: Story = {};
export const Checked: Story = {
  play: async ({ canvas }) => {
    const check = canvas.getByRole('checkbox');
    const [create] = canvas.getAllByRole('button');
    await expect(create).toBeDisabled();
    check.focus();
    await userEvent.keyboard('[Space]');
    await expect(check).toBeChecked();
    await expect(create).toBeEnabled();
  },
};
export const Submitting: Story = { args: { stage: 'submitting' } };
export const Submitted: Story = { args: { stage: 'submitted' } };
export const Cancelling: Story = { args: { stage: 'cancelling' } };
export const Stale: Story = { args: { stage: 'stale' } };
export const Unavailable: Story = { args: { stage: 'unavailable' } };
export const Renewal: Story = { args: { mode: 'required' } };
export const Notice: Story = { args: { mode: 'notice' } };
export const UkrainianPhone: Story = {
  ...Renewal,
  globals: { locale: 'ua', viewport: { value: 'phone' } },
};
export const CzechPhone: Story = {
  ...Notice,
  globals: { locale: 'cs', viewport: { value: 'phone' } },
};
