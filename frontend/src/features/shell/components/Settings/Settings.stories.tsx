import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import { useRef, useState } from 'react';

import { SessionContext } from '@/features/account';
import { guestProviders } from '@stories/shell/discovery';
import type { LocalDraftProps } from '@/features/sharing';
import Layout from '@/features/shell/components/Layout';
import { Settings } from '@/features/shell/components/Settings/Settings';

type ExampleProps = { initial: LocalDraftProps['draft']; guest?: boolean; disconnected?: boolean };

const noop = () => {};

function Example({ initial, guest, disconnected }: ExampleProps) {
  const [draft, setDraft] = useState(initial);
  const preference = useRef(false);
  const user = guest
    ? null
    : {
        id: '1',
        name: 'Pat',
        membership: { key: 'free', name: 'Free', benefits: [], ends_at: null, fallback: null },
        premium_styles: false,
        role: 'member' as const,
        image: null,
      };
  const onExit = async (value?: boolean) => (preference.current = value ?? preference.current);
  const clear = async () => setDraft('empty');
  const retry = () => setDraft('available');
  const drafts = {
    owner: user?.id ?? 'guest',
    draft,
    clear,
    retry,
    onExit: guest ? undefined : onExit,
  };

  return (
    <SessionContext.Provider
      value={{
        user,
        offeredProviders: guest ? guestProviders : [],
        failed: false,
        refresh: noop,
        login: noop,
        logout: noop,
      }}
    >
      <Layout>
        <Settings drafts={drafts} back={noop} disconnected={disconnected} />
      </Layout>
    </SessionContext.Provider>
  );
}

const meta = {
  title: 'Pages/Settings',
  component: Example,
  parameters: { layout: 'fullscreen', nextjs: { router: { pathname: '/settings' } } },
  args: { initial: 'available' },
} satisfies Meta<typeof Example>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Member: Story = {};
export const Guest: Story = { args: { guest: true } };
export const Loading: Story = { args: { initial: 'loading' } };
export const Empty: Story = { args: { initial: 'empty' } };
export const ClearedOffline: Story = { args: { initial: 'empty', disconnected: true } };
export const Pending: Story = { args: { initial: 'pending' } };
export const StorageError: Story = { args: { initial: 'unavailable' } };
export const Phone: Story = { globals: { locale: 'ua', viewport: { value: 'phone' } } };
export const Czech: Story = { globals: { locale: 'cs' } };
export const Confirm: Story = {
  globals: { locale: 'en' },
  play: async ({ canvasElement }) => {
    const page = within(canvasElement);
    await userEvent.click(await page.findByRole('button', { name: 'Clear draft now' }));
    await expect(await page.findByRole('button', { name: 'Cancel' })).toHaveFocus();
  },
};
