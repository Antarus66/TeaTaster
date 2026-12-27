import { useCallback, useEffect, useRef, useState } from 'react';

import { Failure } from '@/shared/http';
import { readSession } from '@/features/account/services/session';
import type { Session } from '@/features/account/types/session';

export function useSessionState(show: (open: boolean) => void) {
  const [session, set] = useState<Session>();
  const [failed, fail] = useState(false);
  const sequence = useRef(0);
  const refresh = useCallback(() => {
    const request = ++sequence.current;
    readSession()
      .then((data) => {
        if (request !== sequence.current) return;

        set(data);
        fail(false);
      })
      .catch((error: unknown) => {
        if (request !== sequence.current) return;

        // A missing login identity invalidates the displayed owner. An
        // offline refresh leaves the existing local draft available.
        if (error instanceof Failure && error.status === 503) {
          set((previous) => (previous?.user ? undefined : previous));
        }

        fail(true);
      });
  }, []);

  useEffect(() => {
    refresh();

    if (new URLSearchParams(location.search).get('signin') === 'retry') {
      queueMicrotask(() => show(true));
    }

    const channel = new BroadcastChannel('tea.session');
    channel.postMessage('check');
    channel.onmessage = refresh;
    window.addEventListener('focus', refresh);

    return () => {
      channel.close();
      window.removeEventListener('focus', refresh);
    };
  }, [refresh, show]);

  function invalidate() {
    sequence.current++;
    set(undefined);
  }

  return { session, failed, refresh, invalidate };
}
