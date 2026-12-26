import { useEffect, useState } from 'react';

import { readList, type api } from '@/shared/http';
import type { Kind, Tea } from '@/shared/types/tea';

export function useTeaOptions(owner: string, attempt: number, request: typeof api) {
  const [loaded, loadedSet] = useState(false);
  const [failed, fail] = useState(false);
  const [teas, list] = useState<Tea[]>([]);
  const [types, options] = useState<Kind[]>([]);

  useEffect(() => {
    if (!owner) return;

    let current = true;
    Promise.all([readList<Tea>(request, 'teas/', () => current), request<Kind[]>('tea-types/')])
      .then(([a, b]) => {
        if (current) {
          list(a);
          options(b);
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
