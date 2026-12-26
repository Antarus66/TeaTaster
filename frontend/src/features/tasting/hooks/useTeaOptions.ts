import { useEffect, useState } from 'react';

import type { api } from '@/shared/http';
import { loadTeaOptions } from '@/features/tasting/services/api';
import type { Kind, Tea } from '@/shared/types/tea';

export function useTeaOptions(owner: string, attempt: number, request: typeof api) {
  const [loaded, loadedSet] = useState(false);
  const [failed, fail] = useState(false);
  const [teas, list] = useState<Tea[]>([]);
  const [types, options] = useState<Kind[]>([]);

  useEffect(() => {
    if (!owner) return;

    let current = true;
    loadTeaOptions(request, () => current)
      .then(({ teas, types }) => {
        if (current) {
          list(teas);
          options(types);
          loadedSet(true);
          fail(false);
        }
      })
      .catch(() => {
        if (current) fail(true);
      });

    return () => {
      current = false;
    };
  }, [owner, attempt, request]);

  return { teas, types, loaded, failed };
}
