import { useEffect, useState } from 'react';

import { readAccount } from '@/features/account/services/account';
import type { AccountResponse } from '@/features/account/types/account.types';
import type { User } from '@/features/account/types/session';

type Snapshot = { owner: User; account?: AccountResponse };

export function useAccount(owner: User | undefined) {
  const [snapshot, setSnapshot] = useState<Snapshot>();

  useEffect(() => {
    if (!owner) return;

    const controller = new AbortController();
    const { signal } = controller;
    readAccount(owner.id, signal)
      .then((account) => {
        if (!signal.aborted) setSnapshot({ owner, account });
      })
      .catch(() => {
        if (!signal.aborted) setSnapshot({ owner });
      });

    return () => controller.abort();
  }, [owner]);

  // A new session observation must revalidate even a previously seen owner.
  return snapshot?.owner === owner ? snapshot : undefined;
}
