import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { SiteHeader } from '@/design-system/organisms/SiteHeader/SiteHeader';

const meta = {
  title: 'Organisms/Site header',
  component: SiteHeader,
  args: { pathname: '/', session: 'guest', ready: true },
} satisfies Meta<typeof SiteHeader>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Guest: Story = {};
export const Member: Story = {
  args: { session: 'member', pathname: '/admin/tea/wheel/availability/' },
};
export const Checking: Story = { args: { session: 'unknown' } };
