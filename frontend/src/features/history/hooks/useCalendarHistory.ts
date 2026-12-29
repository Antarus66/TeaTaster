import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';

import { useHistory } from '@/features/history/hooks/useHistory';
import type { Filters } from '@/features/history/models/historyFilters';
import { dayFilters, type ActivityEntry } from '@/features/history/models/activity';
import { loadMonth } from '@/features/history/services/month';

type Read = { month: string; zone: string; query: Filters; revision: number; owner: string };
type Result = { state: 'ready'; entries: readonly ActivityEntry[] } | { state: 'error' };

function useActivity(request: Read) {
  const [retryCount, retry] = useState(0);
  const [result, setResult] = useState<{ request: Read; retryCount: number; value: Result }>();

  useEffect(() => {
    let active = true;
    const current = () => active;
    const { month, zone, query } = request;
    queueMicrotask(async () => {
      if (!month || !active) return;

      try {
        const entries = await loadMonth(month, query, zone, current);

        if (active) setResult({ request, retryCount, value: { state: 'ready', entries } });
      } catch {
        if (active) setResult({ request, retryCount, value: { state: 'error' } });
      }
    });
    return () => {
      active = false;
    };
  }, [request, retryCount]);

  if (result?.request !== request || result.retryCount !== retryCount) {
    return { state: 'loading' } as const;
  }

  if (result.value.state === 'error') {
    return { state: 'error', retry: () => retry((n) => n + 1) } as const;
  }

  return result.value;
}

function watchDate(notify: () => void) {
  const timer = window.setInterval(notify, 60_000);
  window.addEventListener('focus', notify);
  return () => {
    window.clearInterval(timer);
    window.removeEventListener('focus', notify);
  };
}

const clientDate = () => new Date().toLocaleDateString('sv-SE');
const serverDate = () => '';

export function useCalendarHistory(owner: string, initial: Filters = {}, date?: string) {
  const liveDate = useSyncExternalStore(watchDate, clientDate, serverDate);
  const today = date ?? liveDate;
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const [view, setView] = useState<string>();
  const [selected, select] = useState<string>();
  const [query, apply] = useState(initial);
  const history = useHistory(initial);
  const { revision } = history;
  const month = view ?? today.slice(0, 7);
  const request = useMemo(
    () => ({ owner, query, month, zone, revision }),
    [owner, query, month, zone, revision],
  );
  const activity = useActivity(request);

  function update(next: Filters) {
    if (next.end && next.end < today && next.end !== query.end) setView(next.end.slice(0, 7));

    apply(next);
    select(undefined);
    history.update(next);
  }
  function pick(day?: string) {
    const next = day === selected ? undefined : day;
    select(next);
    history.update(dayFilters(query, next));
  }
  function changeMonth(value: string) {
    if (selected) pick();

    setView(value);
  }

  return {
    ...history,
    query,
    update,
    calendar: { today, zone, month, selected, activity, pick, changeMonth },
  };
}
