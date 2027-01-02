import { useTranslation } from 'react-i18next';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useRouter } from 'next/router';

import { providerTarget } from '@/shared/http';
import { Alert, Input, type SignInProvider } from '@/design-system';

import { useSessionState } from '@/features/account/hooks/useSessionState';
import { useLogout, type LogoutCleanup } from '@/features/account/hooks/useLogout';
import { SessionContext } from '@/features/account/hooks/useSession';
import { SignInContext } from '@/features/account/hooks/contexts/signInContext';
import { SignInDialog } from '@/features/account/components/SignInDialog';
import { RegistrationContext } from '@/features/account/hooks/contexts/registrationContext';
import {
  awaitingRegistration,
  offeredEmailActions,
  offeredProviders,
  termsSource,
} from '@/features/account/services/session';

export function SessionProvider<Item>({
  children,
  ...cleanup
}: LogoutCleanup<Item> & { children: ReactNode }) {
  const { t } = useTranslation();
  const [open, show] = useState(false);
  const [erased, setErased] = useState(false);
  const router = useRouter();
  const providerForm = useRef<HTMLFormElement>(null);
  const returnPath = useRef<HTMLInputElement>(null);
  const sessionState = useSessionState(show);
  const { session, failed, refresh } = sessionState;
  const { notice, logout } = useLogout(sessionState, cleanup);
  const failedSignIn = failed || (session && !session.csrf);
  const status = failedSignIn ? 'failed' : session ? 'ready' : 'loading';
  const offered = session && status === 'ready' ? offeredProviders(session) : [];
  const registration = session && termsSource(session);

  useEffect(() => {
    if (!erased) return;

    const clear = () => setErased(false);
    router.events.on('routeChangeStart', clear);
    return () => router.events.off('routeChangeStart', clear);
  }, [erased, router.events]);

  function onAccountErased() {
    // Completing erasure must not run the optional sign-out draft cleanup.
    sessionState.invalidate();
    setErased(router.pathname === '/account');
    const channel = new BroadcastChannel('tea.session');
    channel.postMessage('erased');
    channel.close();
    refresh();
  }

  function start(provider: SignInProvider) {
    const form = providerForm.current;

    if (!session?.csrf || failed || !form || !returnPath.current) return;

    const next = ['/new-degustation', '/collection', '/membership/invitation'].includes(
      location.pathname,
    )
      ? location.pathname
      : '/';
    try {
      form.action = providerTarget(provider, next);
    } catch {
      refresh();
      return;
    }
    returnPath.current.value = next;
    form.requestSubmit();
  }

  const showLogin = () => show(true);

  const closeLogin = () => show(false);

  return (
    <SessionContext.Provider
      value={{
        user: session?.user,
        offeredProviders: offered,
        emailActions: session && status === 'ready' ? offeredEmailActions(session) : undefined,
        featureFlags: status === 'ready' ? session?.feature_flags : undefined,
        failed,
        checking: sessionState.checking,
        registrationPending: registration && awaitingRegistration(registration),
        erased,
        onAccountErased,
        refresh,
        login: showLogin,
        logout,
      }}
    >
      <SignInContext.Provider value={{ status, start, retry: refresh }}>
        {notice && <Alert>{t(notice)}</Alert>}
        <RegistrationContext.Provider value={registration}>{children}</RegistrationContext.Provider>
        <form ref={providerForm} method="post" hidden>
          <Input type="hidden" name="csrfmiddlewaretoken" value={session?.csrf ?? ''} />
          <Input type="hidden" name="next" ref={returnPath} />
        </form>
        <SignInDialog open={open} onClose={closeLogin} />
      </SignInContext.Provider>
    </SessionContext.Provider>
  );
}
