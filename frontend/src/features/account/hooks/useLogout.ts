import { useState } from 'react';
import { useRouter } from 'next/router';

import { endSession } from '@/features/account/services/session';
import type { useSessionState } from '@/features/account/hooks/useSessionState';

export type LogoutCleanup<Item> = {
  beforeLogout: (owner: string) => Promise<Item[]>;
  afterLogout: (owner: string, expected: Item[]) => Promise<Item[]>;
};

export function useLogout<Item>(
  {
    session,
    invalidate,
    refresh,
  }: Pick<ReturnType<typeof useSessionState>, 'session' | 'invalidate' | 'refresh'>,
  { beforeLogout, afterLogout }: LogoutCleanup<Item>,
) {
  const router = useRouter();
  const [notice, notify] = useState('');

  async function logout() {
    const owner = session?.user?.id;

    if (!owner) return;

    notify('');
    // A storage failure must never prevent server-side logout.
    const expected = await beforeLogout(owner).catch(() => null);
    try {
      await endSession(session);
      invalidate();
      const channel = new BroadcastChannel('tea.session');
      channel.postMessage('logout');
      channel.close();

      if (!expected) {
        notify('ui.cleanupFailed');
      } else if (expected.length) {
        try {
          const retained = await afterLogout(owner, expected);

          if (retained.length) notify('ui.pendingRetained');
        } catch {
          notify('ui.cleanupFailed');
        }
      }

      await router.replace('/');
      refresh();
    } catch {
      refresh();
    }
  }

  return { notice, logout };
}
