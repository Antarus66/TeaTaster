import { useEffect, useState } from 'react';
import { loadHistory } from '../services/historyService';
import type { TimelineData } from '../types/history.types';
import type { Filters } from '../models/historyFilters';
import type { Kind } from '@/domain/tea';

export function useHistory() {
  const [revision, setRevision] = useState(0);
  const [pending, setPending] = useState(true);
  const [query, setQuery] = useState<Filters>({}),
    [page, setPage] = useState(1),
    [types, setTypes] = useState<Kind[]>([]),
    [data, setData] = useState<TimelineData>(),
    [error, setError] = useState(false);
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
  return {
    query,
    types,
    data,
    update,
    pending,
    error,
    page,
    goToPage,
    refresh: () => setRevision((n) => n + 1),
  };
}
