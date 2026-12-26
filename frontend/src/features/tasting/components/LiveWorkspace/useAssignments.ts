import { useRef, useState, type RefObject } from 'react';

import type { Aroma } from '@/shared/models/wheel';
import type { Draft } from '@/features/tasting/models/draft';

export function useAssignments(
  draft: Draft | undefined,
  picks: Aroma[],
  area: RefObject<HTMLDivElement | null>,
) {
  const [assigning, setAssigning] = useState<{ draft: Draft; picks: Aroma[] }>();
  const trackingRef = useRef<HTMLDivElement>(null);

  function closeAssignment() {
    setAssigning(undefined);
    // Rotation can unmount the element to which Dialog normally returns focus.
    requestAnimationFrame(() => {
      if (document.activeElement !== document.body) return;

      const selector = 'input[type=checkbox], button';
      const target = trackingRef.current?.querySelector<HTMLElement>(selector);

      if (target?.getClientRects().length) return target.focus();

      area.current?.querySelector<HTMLButtonElement>('.switch')?.focus();
    });
  }

  const startAssignment = () => {
    if (draft) setAssigning({ draft, picks });
  };

  return { trackingRef, assigning, startAssignment, closeAssignment };
}
