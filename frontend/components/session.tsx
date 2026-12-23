import { useTranslation } from 'react-i18next';
import { clearOrdinary, signOutSnapshot } from '../models/drafts';
import { Alert, Input, type SignInProvider } from '../design-system';
import { SignInContext, SignInDialog } from './SignIn';
import { useRouter } from 'next/router';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  ReactNode,
} from 'react';

export class Failure extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function api<T>(
  path: string,
  body?: unknown,
  method = body === undefined ? 'GET' : 'POST',
  revision?: string,
): Promise<T> {
  const token = document.cookie.match(/(?:^|; )csrftoken=([^;]+)/)?.[1] || '';
  const res = await fetch('/api/v1/' + path, {
    method,
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json', 'X-CSRFToken': token, ...(revision ? { 'X-Share-Revision': revision } : {}) },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Failure(res.status, data.detail || JSON.stringify(data));
  }
  return res.status === 204 ? (undefined as T) : res.json();
}

type User = { id: string; name: string; image: string | null; role: 'admin' | 'member' };
type Session = { user: User | null; csrf: string };
const Context = createContext<{
  user: User | null | undefined;
  failed: boolean;
  refresh: () => void;
  login: () => void;
  logout: () => void;
}>({ user: undefined, failed: false, refresh: () => {}, login: () => {}, logout: () => {} });
export const useSession = () => useContext(Context);

export function SessionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { t } = useTranslation();
  const [notice, notify] = useState('');
  const [session, set] = useState<Session>();
  const [failed, fail] = useState(false);
  const [open, show] = useState(false);
  const providerForm = useRef<HTMLFormElement>(null);
  const returnPath = useRef<HTMLInputElement>(null);
  const sequence = useRef(0);
  const refresh = useCallback(() => {
    const request = ++sequence.current;
    api<Session>('session/')
      .then((data) => {
        if (request !== sequence.current) return;
        set(data);
        fail(false);
      })
      .catch(() => {
        if (request === sequence.current) fail(true);
      });
  }, []);
  useEffect(() => {
    refresh();
    if (new URLSearchParams(location.search).get('signin') === 'retry')
      queueMicrotask(() => show(true));
    const channel = new BroadcastChannel('tea.session');
    channel.postMessage('check');
    channel.onmessage = refresh;
    window.addEventListener('focus', refresh);
    return () => {
      channel.close();
      window.removeEventListener('focus', refresh);
    };
  }, [refresh]);
  async function logout() {
    const owner = session?.user?.id;
    if (!owner) return;
    notify('');
    // A storage failure must never prevent server-side logout.
    const expected = await signOutSnapshot(owner).catch(() => null);
    try {
      await api('logout/', {});
      sequence.current++;
      set(undefined);
      const channel = new BroadcastChannel('tea.session');
      channel.postMessage('logout');
      channel.close();
      if (!expected) notify('ui.cleanupFailed');
      else if (expected.length) {
        try {
          const retained = await clearOrdinary(owner, expected);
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
  function start(provider: SignInProvider) {
    const form = providerForm.current;
    if (!session?.csrf || failed || !form || !returnPath.current) return;
    form.action = '/accounts/' + provider + '/login/';
    returnPath.current.value = location.pathname;
    form.requestSubmit();
  }
  return (
    <Context.Provider
      value={{
        user: session?.user,
        failed,
        refresh,
        login: () => show(true),
        logout,
      }}
    >
      <SignInContext.Provider
        value={{
          status: failed || (session && !session.csrf) ? 'failed' : session ? 'ready' : 'loading',
          start,
          retry: refresh,
        }}
      >
        {notice && <Alert>{t(notice)}</Alert>}
        {children}
        <form ref={providerForm} method="post" hidden>
          <Input type="hidden" name="csrfmiddlewaretoken" value={session?.csrf ?? ''} />
          <Input type="hidden" name="next" ref={returnPath} />
        </form>
        <SignInDialog open={open} onClose={() => show(false)} />
      </SignInContext.Provider>
    </Context.Provider>
  );
}

export { Context as SessionContext };
