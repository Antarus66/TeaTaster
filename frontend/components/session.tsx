import { DialogTitle } from '../design-system/overlays';
import { Button, Input, Dialog } from '../design-system';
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
import { useTranslation } from 'react-i18next';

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
): Promise<T> {
  const token = document.cookie.match(/(?:^|; )csrftoken=([^;]+)/)?.[1] || '';
  const res = await fetch('/api/v1/' + path, {
    method,
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json', 'X-CSRFToken': token },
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
  const [session, set] = useState<Session>();
  const [failed, fail] = useState(false);
  const [open, show] = useState(false);
  const { t } = useTranslation();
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
    if (location.search.includes('signin=retry')) queueMicrotask(() => show(true));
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
    try {
      await api('logout/', {});
      sequence.current++;
      set(undefined);
      const channel = new BroadcastChannel('tea.session');
      channel.postMessage('logout');
      channel.close();
      await router.replace('/');
      refresh();
    } catch {
      refresh();
    }
  }
  return (
    <Context.Provider
      value={{ user: session?.user, failed, refresh, login: () => show(true), logout }}
    >
      {children}
      <Dialog open={open} onClose={() => show(false)}>
        <DialogTitle>{t('navbar.signin')}</DialogTitle>
        {session &&
          ['GitHub', 'Google', 'Facebook'].map((provider) => (
            <form
              key={provider}
              action={'/accounts/' + provider.toLowerCase() + '/login/'}
              method="post"
            >
              <Input type="hidden" name="csrfmiddlewaretoken" value={session.csrf} />
              <Input type="hidden" name="next" value={open ? location.pathname : '/'} />
              <Button type="submit" style={{ width: '100%' }}>
                {t('ui.provider', { provider })}
              </Button>
            </form>
          ))}
        <Button onClick={() => show(false)}>{t('ui.cancel')}</Button>
      </Dialog>
    </Context.Provider>
  );
}

export { Context as SessionContext };
