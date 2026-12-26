import { useState } from 'react';

import type { Draft } from '@/features/tasting/models/draft';

import { showDetails, toggleGroup } from '@/features/tasting/models/phone';

export function useWorkspacePanes(
  draft: Draft | undefined,
  initialDetails: string | null,
  remember?: (id: string | null) => void,
) {
  const draftId = draft?.id;
  const [detailsId, setDetailsId] = useState(initialDetails);
  const [disclosures, setOpen] = useState<{ id: string | undefined; groups: Set<number> }>();
  const expanded =
    disclosures && disclosures.id === draftId ? disclosures.groups : new Set<number>();

  function selectPane(id: string | null) {
    setDetailsId(id);
    remember?.(id);
  }

  return {
    active: showDetails(draftId, detailsId, !!draft?.pending),
    switchPane: () => selectPane(detailsId === draftId ? null : (draftId ?? null)),
    showSelections: () => selectPane(null),
    // A validation error reveals the form without changing the saved pane.
    reveal: () => setDetailsId(draftId ?? null),
    disclosure: {
      expanded,
      onToggle: (number: number) => setOpen({ id: draftId, groups: toggleGroup(expanded, number) }),
    },
  };
}
