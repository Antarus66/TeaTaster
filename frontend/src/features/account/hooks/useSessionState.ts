import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

import { Failure, resetDiscovery } from '@/shared/http';
import { readSession } from '@/features/account/services/session';
import type { Session } from '@/features/account/types/session';

export function useSessionState(show: (open: boolean) => void) {
  const [session, set] = useState<Session>();
  const [failed, fail] = useState(false);
  const [checking, setChecking] = useState(false);
  const sequence = useRef(0);
  const discover = useCallback(() => {
    const request = ++sequence.current;
    readSession()
      .then((data) => {
        if (request !== sequence.current) return;

        set(data);
        setChecking(false);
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
        setChecking(false);
      });
  }, []);

  const refresh = useCallback(() => {
    setChecking(true);
    discover();
  }, [discover]);

  const invalidate = useCallback(() => {
    sequence.current++;
    set(undefined);
    resetDiscovery();
  }, []);

  useEffect(() => {
    discover();

    if (new URLSearchParams(location.search).get('signin') === 'retry') {
      queueMicrotask(() => show(true));
    }

    const channel = new BroadcastChannel('tea.session');
    channel.postMessage('check');
    channel.onmessage = ({ data }) => {
      if (data === 'logout' || data === 'erased') invalidate();

      refresh();
    };

    function restore(event: PageTransitionEvent) {
      if (event.persisted) refresh();
    }

    // Hide the previous account before the browser freezes a history entry.
    function conceal(event: PageTransitionEvent) {
      if (event.persisted && location.pathname === '/account') {
        flushSync(invalidate);
      }
    }

    window.addEventListener('focus', refresh);
    window.addEventListener('pagehide', conceal);
    window.addEventListener('pageshow', restore);

    return () => {
      channel.close();
      window.removeEventListener('focus', refresh);
      window.removeEventListener('pagehide', conceal);
      window.removeEventListener('pageshow', restore);
    };
  }, [refresh, show, invalidate, discover]);

  return { session, failed, checking, refresh, invalidate };
}
