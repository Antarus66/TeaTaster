import { useEffect, useState } from 'react';

import type { Kind } from '@/shared/types/tea';

import { loadHistory } from '@/features/history/services/historyService';
import type { Continuation, TimelineDocument } from '@/features/history/types/controls';
import type { TimelineData } from '@/features/history/types/history.types';
import type { Filters } from '@/features/history/models/historyFilters';

export function useHistory(initial: Filters = {}) {
  const [revision, setRevision] = useState(0);
  const [pending, setPending] = useState(true);
  const [query, setQuery] = useState<Filters>(initial);
  const [page, setPage] = useState(1);
  const [turn, setTurn] = useState<Continuation>();
  const [source, setSource] = useState<TimelineDocument>();
  const [types, setTypes] = useState<Kind[]>([]);
  const [data, setData] = useState<TimelineData>();
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    // Skip a superseded effect before dispatching its requests (including Strict Mode remounts).
    queueMicrotask(async () => {
      if (!active) return;

      try {
        const [rows, kinds, origin] = await loadHistory(query, page, turn);

        if (!active) return;

        setSource(origin);
        setData(rows);
        setTypes(kinds);
        setError(false);
      } catch {
        if (active) setError(true);
      } finally {
        if (active) setPending(false);
      }
    });

    return () => {
      active = false;
    };
  }, [page, query, revision, turn]);

  function goToPage(next: number) {
    const relation = next > page ? 'next' : 'prev';

    if (Math.abs(next - page) !== 1 || !source?._links[relation]) return;

    setTurn({ from: source, relation });
    setPending(true);
    setPage(next);
  }

  function update(filters: Filters) {
    setQuery({ ...filters });
    setSource(undefined);
    setTurn(undefined);
    setPending(true);
    setPage(1);
  }

  function retryPage() {
    setPending(true);
    setRevision((n) => n + 1);
  }

  function refresh() {
    setTurn(undefined);
    setPage(1);
    setPending(true);
    setRevision((n) => n + 1);
  }

  return {
    query,
    types,
    data,
    update,
    pending,
    error,
    page,
    goToPage,
    refresh,
    retryPage,
    revision,
    canPrevious: !!source?._links.prev,
    canNext: !!source?._links.next,
  };
}
