import { useCallback, useEffect, useRef, useState } from 'react';

import type { Draft } from '@/features/tasting/models/draft';
import { readCurrentWheel } from '@/features/tasting/services/api';
import type { api } from '@/shared/http';
import { publishedWheel } from '@/shared/models/wheel';
import type { Wheel } from '@/shared/types/wheel';

type Menu = Pick<Wheel, 'alternatives' | 'previews' | 'premium_order'>;

// Availability changes independently of a draft's pinned tree. Refresh
// only the menu, without writing the draft or replacing its original wheel.
export function useWheelOptions(
  draft: Draft | undefined,
  generation: number | undefined,
  request: typeof api,
) {
  const { owner, id, wheel } = draft ?? {};
  const latest = useRef<AbortController | null>(null);
  const [recovered, setRecovered] = useState<
    Menu & {
      owner?: string;
      id?: string;
      generation?: number;
    }
  >();

  const refresh = useCallback(async () => {
    latest.current?.abort();
    const ticket = new AbortController();
    latest.current = ticket;
    try {
      const { alternatives, previews, premium_order } = publishedWheel(
        await readCurrentWheel(request),
      );

      if (!alternatives?.length || ticket.signal.aborted) return false;

      setRecovered({ owner, id, generation, alternatives, previews, premium_order });
      return true;
    } catch {
      return false;
    }
  }, [request, owner, id, generation]);

  useEffect(() => {
    if (!wheel || generation === undefined) return;

    let active = true;

    if (!wheel.alternatives) {
      queueMicrotask(() => {
        if (active) void refresh();
      });
    }

    window.addEventListener('online', refresh);
    return () => {
      active = false;
      latest.current?.abort();
      window.removeEventListener('online', refresh);
    };
  }, [wheel, generation, refresh]);

  const menu =
    recovered &&
    recovered.generation === generation &&
    recovered.owner === owner &&
    recovered.id === id
      ? recovered
      : wheel;
  return {
    options: menu?.alternatives,
    previews: menu?.previews,
    premiumOrder: menu?.premium_order,
    refresh,
  };
}
