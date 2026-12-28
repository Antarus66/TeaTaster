import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';

import { Surface, TermsNotice } from '@/design-system';

type Status = 'ready' | 'saving' | 'failed' | 'unavailable';

function Example({ status }: { status: Status }) {
  const [closed, close] = useState(false);
  const dismiss = () => close(true);

  if (closed) return null;

  if (status === 'unavailable') return <TermsNotice status={status} onRetry={dismiss} />;

  return <TermsNotice version="1.0.2" status={status} onDismiss={dismiss} />;
}

const meta = {
  title: 'Templates/Terms notice',
  component: Example,
  decorators: [
    (Story) => (
      <Surface variant="paper">
        <Story />
      </Surface>
    ),
  ],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Example>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Update: Story = { args: { status: 'ready' } };
export const Failed: Story = { args: { status: 'failed' } };
export const Saving: Story = { args: { status: 'saving' } };
export const Unavailable: Story = { args: { status: 'unavailable' } };
