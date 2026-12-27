import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { SessionContext } from '@/features/account';
import { Layout } from '@/features/shell';

const noop = () => {};

function MemberDrawer({
  session,
}: {
  session: 'member' | 'missing' | 'guest' | 'pending' | 'checking' | 'failed';
}) {
  const member = {
    id: 'sample',
    name: session === 'missing' ? '' : 'Alex Novak',
    image: null,
    premium_styles: false,
    role: 'member' as const,
  };
  const user = session === 'pending' ? undefined : session === 'guest' ? null : member;
  return (
    <SessionContext.Provider
      value={{
        user,
        checking: session === 'checking',
        failed: session === 'failed',
        login: noop,
        logout: noop,
        refresh: noop,
      }}
    >
      <Layout />
    </SessionContext.Provider>
  );
}

const meta = {
  title: 'Pages/Member Drawer',
  component: MemberDrawer,
  parameters: { layout: 'fullscreen', nextjs: { router: { pathname: '/account' } } },
} satisfies Meta<typeof MemberDrawer>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Member: Story = { args: { session: 'member' } };
export const Missing: Story = { args: { session: 'missing' } };
export const Guest: Story = { args: { session: 'guest' } };
export const Pending: Story = { args: { session: 'pending' } };
export const Failure: Story = { args: { session: 'failed' } };
export const Checking: Story = { args: { session: 'checking' } };
