import { useEffect, useState } from 'react';

import type { Draft } from '@/features/tasting/models/draft';
import { readCurrentWheel } from '@/features/tasting/services/api';
import type { api } from '@/shared/http';
import { publishedWheel } from '@/shared/models/wheel';
import type { WheelOption } from '@/shared/types/wheel';

// Older drafts have a pinned tree but no menu. Recover only the free options,
// never the new default tree, and leave the offline copy unchanged.
export function useWheelOptions(
  draft: Draft | undefined,
  generation: number | undefined,
  request: typeof api,
) {
  const { owner, id, wheel } = draft ?? {};
  const [recovered, setRecovered] = useState<{
    owner?: string;
    id?: string;
    generation?: number;
    options?: WheelOption[];
  }>();

  useEffect(() => {
    if (!wheel || wheel.alternatives || generation === undefined) return;

    let active = true;

    async function recover() {
      try {
        const { alternatives } = publishedWheel(await readCurrentWheel(request));

        if (active) setRecovered({ owner, id, generation, options: alternatives });
      } catch {
        // The original edition remains editable offline. Retry on reconnect.
      }
    }

    void recover();
    window.addEventListener('online', recover);
    return () => {
      active = false;
      window.removeEventListener('online', recover);
    };
  }, [wheel, owner, id, generation, request]);

  if (!wheel || wheel.alternatives) return wheel?.alternatives;

  if (
    recovered &&
    recovered.generation === generation &&
    recovered.owner === owner &&
    recovered.id === id
  ) {
    return recovered.options;
  }
}
