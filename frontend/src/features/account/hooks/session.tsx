import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/router';
import { createContext, useContext, useRef, useState, type ReactNode } from 'react';

import { sendRequest } from '@/shared/http';
import type { Draft } from '@/domain/tasting';
import { Alert, Input, type SignInProvider } from '@/design-system';

import type { User } from '@/features/account/types/session';
import { useSessionState } from '@/features/account/hooks/useSessionState';
import { SignInContext } from '@/features/account/hooks/signInContext';
import { SignInDialog } from '@/features/account/components/SignInDialog';

const Context = createContext<{
  // Undefined while resolving, null for a guest and User for a member.
  user: User | null | undefined;
  failed: boolean;
  refresh: () => void;
  login: () => void;
  logout: () => void;
}>({ user: undefined, failed: false, refresh: () => {}, login: () => {}, logout: () => {} });

export const useSession = () => useContext(Context);

type SessionProps = {
  children: ReactNode;
  beforeLogout: (owner: string) => Promise<Draft[]>;
  afterLogout: (owner: string, expected: Draft[]) => Promise<Draft[]>;
};

function useLogout(
  { session, invalidate, refresh }: ReturnType<typeof useSessionState>,
  beforeLogout: SessionProps['beforeLogout'],
  afterLogout: SessionProps['afterLogout'],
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
      await sendRequest('logout/', {});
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

export function SessionProvider({ children, beforeLogout, afterLogout }: SessionProps) {
  const { t } = useTranslation();
  const [open, show] = useState(false);
  const providerForm = useRef<HTMLFormElement>(null);
  const returnPath = useRef<HTMLInputElement>(null);
  const sessionState = useSessionState(show);
  const { session, failed, refresh } = sessionState;
  const { notice, logout } = useLogout(sessionState, beforeLogout, afterLogout);
  const failedSignIn = failed || (session && !session.csrf);
  const status = failedSignIn ? 'failed' : session ? 'ready' : 'loading';

  function start(provider: SignInProvider) {
    const form = providerForm.current;

    if (!session?.csrf || failed || !form || !returnPath.current) return;

    form.action = '/accounts/' + provider + '/login/';
    returnPath.current.value = location.pathname;
    form.requestSubmit();
  }

  const showLogin = () => show(true);

  const closeLogin = () => show(false);

  return (
    <Context.Provider
      value={{
        user: session?.user,
        failed,
        refresh,
        login: showLogin,
        logout,
      }}
    >
      <SignInContext.Provider value={{ status, start, retry: refresh }}>
        {notice && <Alert>{t(notice)}</Alert>}
        {children}
        <form ref={providerForm} method="post" hidden>
          <Input type="hidden" name="csrfmiddlewaretoken" value={session?.csrf ?? ''} />
          <Input type="hidden" name="next" ref={returnPath} />
        </form>
        <SignInDialog open={open} onClose={closeLogin} />
      </SignInContext.Provider>
    </Context.Provider>
  );
}

export { Context as SessionContext };
