import type { Draft } from '@/domain/tasting';
import type { Aroma } from '@/domain/wheel';

import { useDraft } from '@/features/tasting/hooks/Drafts';
import AssignInfusions from '@/features/tasting/components/AssignInfusions/AssignInfusions';
import { withPicks } from '@/features/tasting/models/selections';

// Keep the staged draft mounted when the controls move between panels.
export function AssignmentDialog({
  draft,
  selected,
  onClose,
}: {
  draft: Draft;
  selected: Aroma[];
  onClose: () => void;
}) {
  const { edit } = useDraft();

  return (
    <AssignInfusions
      aromas={selected.filter((node) => draft.picks[node.id]?.length === 0)}
      initial={draft.picks}
      onCancel={onClose}
      onConfirm={(picks) => {
        void edit((d) =>
          !d.pending && d.id === draft.id && d.revision === draft.revision
            ? { ...withPicks(d, picks), tracking: true }
            : d,
        );
        onClose();
      }}
    />
  );
}
