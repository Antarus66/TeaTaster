import { useEffect, useRef, useState } from 'react';

import { Failure } from '@/shared/http';

import type { PasswordScreen } from '@/features/account/components/PasswordView/PasswordView';
import {
  confirmEmail,
  inspectEmailLink,
  inspectPasswordLink,
  requestPasswordReset,
  resetPassword,
  signInWithEmail,
  signUpWithEmail,
  verifyPassword,
} from '@/features/account/services/password/operations';
import type { PasswordOutcome, ProofBody } from '@/features/account/types/password';

export type PasswordRoute = 'sign-in' | 'sign-up' | 'verify-email' | 'password-reset';
const returnKey = 'tea.email-sign-in.return';

export function safeReturn(value: unknown): string {
  return value === '/new-degustation' ||
    value === '/collection' ||
    value === '/membership/invitation'
    ? value
    : '/';
}

function getReturn(next: unknown) {
  try {
    return safeReturn(typeof next === 'string' ? next : sessionStorage.getItem(returnKey));
  } catch {
    return safeReturn(next);
  }
}

function failureLabel(error: unknown, kind: PasswordScreen['kind']) {
  if (!(error instanceof Failure)) return 'failed';

  if (error.status === 503) return 'unavailable';

  if (error.status === 429) return 'wait';

  if (error.status === 400) {
    if (kind === 'sign-in' || kind === 'proof') return 'credentials';

    if (kind === 'sign-up' || kind === 'set-password') return 'invalidPassword';
  }

  return 'failed';
}

type Input = { email: string; password: string };

export function usePasswordAccess(
  route: PasswordRoute,
  purpose: ProofBody['purpose'] | undefined,
  returnTo: unknown,
  sessionReady: boolean,
) {
  const [screen, setScreen] = useState<PasswordScreen>({ kind: 'waiting' });
  const [next, setNext] = useState('/');
  const [busy, setBusy] = useState(false);
  const [error, fail] = useState<string>();
  const mailKey = useRef<string | null>(null);
  const active = useRef<AbortController | undefined>(undefined);
  const lastEmail = useRef('');
  const [attempt, retry] = useState(0);

  useEffect(() => {
    // The draft workspace remounts when guest discovery resolves. Leave
    // the fragment in the browser until the session owner is known.
    if (!sessionReady) return;

    const controller = new AbortController();
    queueMicrotask(() => {
      if (controller.signal.aborted) return;

      const destination = getReturn(returnTo);
      setNext(destination);
      setBusy(false);
      fail(undefined);

      if (mailKey.current === null) {
        mailKey.current = new URLSearchParams(location.hash.slice(1)).get('key') ?? '';

        if (location.hash) {
          history.replaceState(history.state, '', location.pathname + location.search);
        }
      }

      const key = mailKey.current;
      const verification = route === 'verify-email';
      const recovery = route === 'password-reset';

      if ((verification || recovery) && key) {
        setScreen({ kind: 'waiting' });
        const inspect = verification ? inspectEmailLink : inspectPasswordLink;
        void inspect(key, controller.signal)
          .then((result) => {
            if (controller.signal.aborted) return;

            setScreen(
              verification ? { kind: 'verify', email: result.email } : { kind: 'set-password' },
            );
          })
          .catch((failure: unknown) => {
            if (controller.signal.aborted) return;

            if (failure instanceof Failure && failure.status === 404) {
              setScreen({ kind: verification ? 'expired-verification' : 'expired-reset' });
            } else {
              fail(failureLabel(failure, 'waiting'));
              setScreen({ kind: 'unavailable' });
            }
          });
      } else {
        const kind = verification
          ? 'expired-verification'
          : recovery
            ? 'request-reset'
            : purpose
              ? 'proof'
              : route;
        setScreen(
          kind === 'sign-in' || kind === 'sign-up' ? { kind, email: lastEmail.current } : { kind },
        );
      }
    });

    return () => {
      controller.abort();
      active.current?.abort();
      active.current = undefined;
    };
  }, [route, purpose, returnTo, attempt, sessionReady]);

  useEffect(() => {
    if (route !== 'verify-email' && route !== 'password-reset') return;

    const changeLink = () => {
      mailKey.current = null;
      retry((value) => value + 1);
    };
    window.addEventListener('hashchange', changeLink);
    return () => window.removeEventListener('hashchange', changeLink);
  }, [route]);

  useEffect(() => {
    document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true });
  }, [screen.kind]);

  function request(input: Input, signal: AbortSignal): Promise<PasswordOutcome> | undefined {
    const { email, password } = input;
    switch (screen.kind) {
      case 'sign-up':
        return signUpWithEmail({ email, password }, signal);
      case 'sign-in':
        return signInWithEmail({ email, password, next }, signal);
      case 'verify':
        return confirmEmail({ key: mailKey.current ?? '' }, signal);
      case 'request-reset':
        return requestPasswordReset({ email }, signal);
      case 'set-password':
        return resetPassword({ key: mailKey.current ?? '', password }, signal);
      case 'proof':
        return purpose && verifyPassword({ password, purpose }, signal);
      default:
        return undefined;
    }
  }

  async function submit(input: Input) {
    if (active.current) return;

    const controller = new AbortController();
    const response = request(input, controller.signal);

    if (!response) return;

    active.current = controller;
    setBusy(true);
    fail(undefined);

    try {
      const result = await response;

      if (controller.signal.aborted) return;

      if (input.email) lastEmail.current = input.email;

      if (result.state === 'signed-in') {
        try {
          sessionStorage.removeItem(returnKey);
        } catch {
          /* Storage can be disabled. */
        }
        const channel = new BroadcastChannel('tea.session');
        channel.postMessage('check');
        channel.close();
        location.assign(new URL(safeReturn(result.next || next), location.origin));
      } else if (result.state === 'proof-approved') {
        location.assign(new URL('/account', location.origin));
      } else if (result.state === 'check-email') {
        try {
          sessionStorage.setItem(returnKey, next);
        } catch {
          /* Storage can be disabled. */
        }
        setScreen({ kind: 'check-email', email: input.email });
      } else if (result.state === 'confirmed') {
        mailKey.current = '';
        setScreen({ kind: 'verified' });
      } else if (result.state === 'reset-requested') {
        setScreen({ kind: 'reset-sent', email: input.email });
      } else if (result.state === 'password-reset') {
        mailKey.current = '';
        setScreen({ kind: 'reset-done' });
      }
    } catch (failure) {
      if (controller.signal.aborted) return;

      if (failure instanceof Failure && failure.status === 404 && screen.kind === 'verify') {
        setScreen({ kind: 'expired-verification' });
      } else if (
        failure instanceof Failure &&
        failure.status === 404 &&
        screen.kind === 'set-password'
      ) {
        setScreen({ kind: 'expired-reset' });
      } else {
        fail(failureLabel(failure, screen.kind));
      }
    } finally {
      if (active.current === controller) {
        active.current = undefined;
        setBusy(false);
      }
    }
  }

  const confirm = () => {
    void submit({ email: '', password: '' });
  };

  function retryPage() {
    fail(undefined);

    if (screen.kind === 'check-email' || screen.kind === 'expired-verification') {
      const page = screen.kind === 'expired-verification' ? 'sign-in' : 'sign-up';
      location.assign(
        new URL('/account/' + page + '?next=' + encodeURIComponent(next), location.origin),
      );
    } else if (screen.kind === 'expired-reset') {
      mailKey.current = '';
      retry((n) => n + 1);
    } else {
      retry((n) => n + 1);
    }
  }

  return { screen, busy, error, next, submit, confirm, retryPage };
}
