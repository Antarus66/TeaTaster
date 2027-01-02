import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, within } from 'storybook/test';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/design-system';
import { Result } from '@/design-system/organisms/Result/Result';
import { Layout } from '@/features/shell';
import { SessionContext } from '@/features/account';
import { guestProviders } from '@stories/shell/discovery';

import { PrivacyDrawer, type Grant } from '@/features/sharing';
import type { GrantAction } from '@/features/sharing/types/api';
import { profileResult } from '@stories/profile/profileFixtures';

const noop = () => {};
type State =
  'active' | 'private' | 'pending' | 'loading' | 'error' | 'guest' | 'visible' | 'unavailable';

function PrivacyExample({ state }: { state: State }) {
  const { t } = useTranslation();
  const [open, show] = useState(true);
  const [draft, setDraft] = useState(state !== 'private');
  const [unavailable, setUnavailable] = useState(state === 'unavailable');
  const guest = state === 'guest';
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
  const failed = useRef(state === 'error');
  const forget = useRef(false);
  const sequence = useRef(1);
  const grant = useRef<Grant>({
    enabled: state !== 'private',
    etag: '"grant-1"',
    path: state === 'private' ? null : '/share/mist-1',
    include_notes: state === 'visible',
  });

  const openDrawer = () => show(true);

  const closeDrawer = () => show(false);

  const savePreference = async (value: boolean | undefined) =>
    (forget.current = value ?? forget.current);

  const clearDraft = async () => setDraft(false);

  const retryDraft = () => setUnavailable(false);

  const copyLink = async () => {};

  const manageLink = async (action: GrantAction, etag?: string, include?: boolean) => {
    if (state === 'loading') return new Promise<Grant>(() => {});

    if (failed.current) {
      failed.current = false;
      throw Error();
    }

    if (action === 'read') return grant.current;

    if (etag !== grant.current.etag) throw Error('Stale grant');

    sequence.current += 1;
    grant.current = {
      ...grant.current,
      etag: '"grant-' + sequence.current + '"',
    };

    if (action === 'revoke') {
      grant.current = { ...grant.current, enabled: false, path: null, include_notes: false };
    }

    if (action === 'issue') {
      grant.current = { ...grant.current, enabled: true, path: '/share/mist-2' };
    }

    if (action === 'consent') {
      if (typeof include !== 'boolean') throw Error('Missing consent');

      grant.current = { ...grant.current, include_notes: include };
    }

    return grant.current;
  };

  return (
    <SessionContext.Provider
      value={{
        user,
        offeredProviders: guest ? guestProviders : [],
        failed: false,
        refresh: noop,
        logout: noop,
        login: noop,
      }}
    >
      <Layout tasting>
        <Result
          result={profileResult}
          actions={
            <Button onClick={openDrawer}>{t(guest ? 'ui.localDrafts' : 'ui.privacy')}</Button>
          }
        />
      </Layout>
      {open && (
        <PrivacyDrawer
          close={closeDrawer}
          tea={profileResult.tea.name}
          drafts={{
            owner: user?.id ?? 'guest',
            draft: unavailable
              ? 'unavailable'
              : state === 'pending'
                ? 'pending'
                : draft
                  ? 'available'
                  : 'empty',
            revision: 'spring/1',
            onExit: guest ? undefined : savePreference,
            clear: clearDraft,
            retry: retryDraft,
          }}
          copy={copyLink}
          manage={guest ? undefined : manageLink}
        />
      )}
    </SessionContext.Provider>
  );
}

const meta = {
  title: 'Pages/Privacy',
  component: PrivacyExample,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof PrivacyExample>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Active: Story = { args: { state: 'active' } };
export const NotesVisible: Story = { args: { state: 'visible' } };
export const PrivateAndEmpty: Story = { args: { state: 'private' } };
export const PendingSave: Story = { args: { state: 'pending' } };
export const Loading: Story = { args: { state: 'loading' } };
export const Retry: Story = { args: { state: 'error' } };
export const GuestDraft: Story = { args: { state: 'guest' } };
export const StorageUnavailable: Story = { args: { state: 'unavailable' } };
export const ConfirmRemoval: Story = {
  args: { state: 'active' },
  globals: { locale: 'ua', viewport: { value: 'phone' } },
  play: async ({ userEvent }) => {
    const drawer = within(await within(document.body).findByRole('dialog'));
    await userEvent.click(
      await drawer.findByRole('button', {
        name: /Clear draft now|Видалити чернетку|Smazat koncept nyní/,
      }),
    );
    await expect(
      await drawer.findByRole('button', { name: /Cancel|Скасувати|Zrušit/ }),
    ).toHaveFocus();
  },
};
