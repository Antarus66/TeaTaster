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
    queueMicrotask(() => {
      if (!active) return;
      loadHistory(query, page)
        .then(([rows, kinds]) => {
          if (active) {
            setData(rows);
            setTypes(kinds);
            setError(false);
            setPending(false);
          }
        })
        .catch(() => {
          if (active) {
            setError(true);
            setPending(false);
          }
        });
    });
    return () => {
      active = false;
    };
  }, [page, query, revision]);
  function update(q: Filters) {
    setQuery(q);
    setPage(1);
    setPending(true);
  }
  return { query, types, data, update, pending, error, setPending, page, setPage, setRevision };
}
