import Head from 'next/head';
import { useRouter } from 'next/router';

import { useSession } from '@/features/account/hooks/useSession';
import { PasswordView } from '@/features/account/components/PasswordView/PasswordView';
import {
  usePasswordAccess,
  type PasswordRoute,
} from '@/features/account/components/PasswordAccess/usePasswordAccess';

export function PasswordAccess({ route }: { route: PasswordRoute }) {
  const { query } = useRouter();
  const { user, failed, emailActions, refresh } = useSession();
  const purpose =
    query.purpose === 'export' || query.purpose === 'delete' ? query.purpose : undefined;
  const access = usePasswordAccess(route, purpose, query.next, user !== undefined);
  const { screen } = access;
  const guestFormAvailable =
    screen.kind === 'sign-in'
      ? emailActions?.signIn
      : screen.kind === 'sign-up'
        ? emailActions?.signUp
        : screen.kind === 'request-reset'
          ? emailActions?.reset
          : true;
  const waiting = user === undefined && !failed;
  const unavailable = failed || (screen.kind === 'proof' ? !user : !guestFormAvailable);
  const retry = () => {
    refresh();
    access.retryPage();
  };

  return (
    <>
      <Head>
        <meta name="referrer" content="no-referrer" />
      </Head>
      <PasswordView
        screen={waiting ? { kind: 'waiting' } : unavailable ? { kind: 'unavailable' } : screen}
        signUp={Boolean(emailActions?.signUp)}
        reset={Boolean(emailActions?.reset)}
        next={access.next}
        busy={access.busy}
        error={access.error}
        onSubmit={access.submit}
        onConfirm={access.confirm}
        onRetry={retry}
      />
    </>
  );
}
