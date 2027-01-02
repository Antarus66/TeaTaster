import { useRef, useState, type RefObject } from 'react';

import type { Draft } from '@/features/tasting/models/draft';

export function useAssignments(draft: Draft | undefined, area: RefObject<HTMLDivElement | null>) {
  const [assigning, setAssigning] = useState<Draft>();
  const trackingRef = useRef<HTMLDivElement>(null);

  // An assignment dialog stages edits against one exact draft revision.
  if (assigning && (assigning !== draft || draft.pending)) setAssigning(undefined);

  function closeAssignment() {
    setAssigning(undefined);
    // Rotation can unmount the element to which Dialog normally returns focus.
    requestAnimationFrame(() => {
      if (document.activeElement !== document.body) return;

      const selector = '[data-infusion-tracking], button';
      const target = trackingRef.current?.querySelector<HTMLElement>(selector);

      if (target?.getClientRects().length) return target.focus();

      area.current?.querySelector<HTMLButtonElement>('.switch')?.focus();
    });
  }

  const startAssignment = () => {
    if (draft) setAssigning(draft);
  };

  return { trackingRef, assigning, startAssignment, closeAssignment };
}
