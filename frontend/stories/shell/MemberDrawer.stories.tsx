import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, within } from 'storybook/test';

import { SessionContext } from '@/features/account';
import { guestProviders } from '@stories/shell/discovery';
import { Layout } from '@/features/shell';
import { DraftContext } from '@/features/tasting';

const noop = () => {};
const edit = async () => false;
const acknowledge = async () => {};

function MemberDrawer({
  session,
}: {
  session: 'member' | 'admin' | 'missing' | 'long' | 'guest' | 'pending' | 'checking' | 'failed';
}) {
  const member = {
    id: 'sample',
    name: session === 'missing' ? '' : session === 'long' ? 'Олександр'.repeat(12) : 'Alex Novak',
    email: session === 'long' ? 'alex'.repeat(22) + '@example.invalid' : undefined,
    image: null,
    membership: {
      key: 'free',
      name: 'Free',
      benefits: [] as string[],
      ends_at: null,
      fallback: null,
    },
    premium_styles: false,
    role: session === 'admin' ? 'admin' : 'member',
  } as const;
  const user = session === 'pending' ? undefined : session === 'guest' ? null : member;
  return (
    <SessionContext.Provider
      value={{
        user,
        offeredProviders: session === 'guest' ? guestProviders : [],
        checking: session === 'checking',
        failed: session === 'failed',
        login: noop,
        logout: noop,
        refresh: noop,
      }}
    >
      <DraftContext.Provider
        value={{
          ready: true,
          start: noop,
          resume: noop,
          edit,
          acknowledge,
        }}
      >
        <Layout />
      </DraftContext.Provider>
    </SessionContext.Provider>
  );
}

const meta = {
  title: 'Pages/Member Drawer',
  component: MemberDrawer,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof MemberDrawer>;
export default meta;
type Story = StoryObj<typeof meta>;

const openDrawer: Story['play'] = async ({ args, canvas, userEvent }) => {
  await userEvent.click(
    canvas.getByRole('button', { name: /Open menu|Відкрити меню|Otevřít nabídku/ }),
  );
  const drawer = await within(document.body).findByRole('navigation');
  await expect(drawer.querySelectorAll('[data-layout="drawer"] a')).toHaveLength(4);
  await expect(drawer.querySelector('a[href="/account"]')).toBeNull();
  await expect(drawer.querySelectorAll('a[href="/collection"]')).toHaveLength(
    args.session === 'member' ? 1 : 0,
  );
  await expect(drawer.querySelectorAll('a[href="/settings"]')).toHaveLength(
    args.session === 'guest' ? 1 : 0,
  );
  await expect(drawer.querySelectorAll(':scope > button')).toHaveLength(
    args.session === 'guest' ? 1 : 0,
  );
};

const openProfile: Story['play'] = async ({ args, canvas, userEvent, parameters }) => {
  await userEvent.click(
    canvas.getByRole('button', { name: /Profile menu|Меню профілю|Nabídka profilu/ }),
  );
  const menu = await within(document.body).findByRole('menu');
  const items = within(menu).getAllByRole('menuitem');

  if (args.session === 'admin') {
    await expect(items[0]).toHaveAccessibleName(/Administration|Адміністрування|Správa/);
    await expect(items[0]).toHaveAttribute('href', '/admin/tea/wheel/availability/');
    await expect(items[0]).toHaveFocus();
  } else {
    await expect(items).toHaveLength(3);
  }

  await expect(menu.querySelector('[aria-current="page"]')).toHaveAttribute(
    'href',
    parameters.nextjs.router.pathname,
  );
};

export const Member: Story = { args: { session: 'member' }, play: openDrawer };
export const Guest: Story = { args: { session: 'guest' }, play: openDrawer };
export const GuestPhone: Story = {
  ...Guest,
  globals: { locale: 'ua', viewport: { value: 'phone' } },
};
export const Pending: Story = { args: { session: 'pending' }, play: openDrawer };
export const Failure: Story = { args: { session: 'failed' }, play: openDrawer };
export const Checking: Story = { args: { session: 'checking' }, play: openDrawer };

export const Missing: Story = {
  args: { session: 'missing' },
  parameters: { nextjs: { router: { pathname: '/account' } } },
  play: openProfile,
};
export const LongIdentity: Story = {
  args: { session: 'long' },
  parameters: { nextjs: { router: { pathname: '/settings' } } },
  globals: { locale: 'cs', viewport: { value: 'phone' } },
  play: openProfile,
};
export const Administrator: Story = { ...Missing, args: { session: 'admin' } };
export const AdministratorPhone: Story = {
  ...Administrator,
  globals: { locale: 'ua', viewport: { value: 'phone' } },
};
