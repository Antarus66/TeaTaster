import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { expect } from 'storybook/test';

import { NoticePage } from '@/features/shell';

const meta = {
  title: 'Pages/Notices',
  component: NoticePage,
} satisfies Meta<typeof NoticePage>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Operator: Story = { args: { kind: 'legal' } };
export const Privacy: Story = {
  args: { kind: 'privacy' },
  play: async ({ canvas }) => {
    const target = canvas.getByRole('article').querySelector('#data-deletion');
    await expect(target).toHaveTextContent(/@/);
    await expect(target).toHaveTextContent(/erase|видалити|výmaz/iu);
  },
};
export const Terms: Story = { args: { kind: 'terms' }, globals: { locale: 'ua' } };
export const Cookies: Story = { args: { kind: 'cookies' }, globals: { locale: 'cs' } };
export const Unavailable: Story = {
  args: { kind: 'terms' },
  parameters: { nextjs: { router: { query: { version: 'missing' } } } },
};
