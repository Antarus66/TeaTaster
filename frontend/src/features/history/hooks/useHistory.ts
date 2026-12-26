import { useEffect, useState } from 'react';

import type { Kind } from '@/shared/types/tea';

import { loadHistory } from '@/features/history/services/historyService';
import type { TimelineData } from '@/features/history/types/history.types';
import type { Filters } from '@/features/history/models/historyFilters';

export function useHistory() {
  const [revision, setRevision] = useState(0);
  const [pending, setPending] = useState(true);
  const [query, setQuery] = useState<Filters>({});
  const [page, setPage] = useState(1);
  const [types, setTypes] = useState<Kind[]>([]);
  const [data, setData] = useState<TimelineData>();
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    // Skip a superseded effect before dispatching its requests (including Strict Mode remounts).
    queueMicrotask(async () => {
      if (!active) return;

      try {
        const [rows, kinds] = await loadHistory(query, page);

        if (!active) return;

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
  }, [page, query, revision]);

  function goToPage(next: number) {
    setPending(true);
    setPage(next);
  }

  function update(filters: Filters) {
    setQuery(filters);
    goToPage(1);
  }

  function refresh() {
    setRevision((n) => n + 1);
  }

  return { query, types, data, update, pending, error, page, goToPage, refresh };
}
