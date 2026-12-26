import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { liveProfile } from '@/domain/profile';
import type { Draft } from '@/domain/tasting';
import { AromaTree } from '@/domain/wheel';

import { useDraft } from '@/features/tasting/hooks/Drafts';

export function useLiveProfile(draft: Draft | undefined, showSelections: () => void) {
  const {
    t,
    i18n: { language },
  } = useTranslation();
  const { edit } = useDraft();
  const wheel = draft?.wheel;
  const tree = useMemo(() => wheel && new AromaTree(wheel.root), [wheel]);
  const profile = useMemo(
    () =>
      draft && tree
        ? liveProfile(draft, tree, language, (key) => t(key))
        : { tree: null, tracking: false, groups: [] },
    [draft, tree, language, t],
  );
  const picks = tree?.leaves().filter((n) => draft?.picks[n.id]) || [];
  const group = draft?.tracking ? draft.current : 0;

  function changeInfusion(current: number) {
    if (!draft || draft.pending || !draft.tracking || draft.current === current) return;

    showSelections();
    void edit((latest) => {
      const sameDraft = latest.id === draft.id && latest.owner === draft.owner;

      if (!sameDraft || !latest.tracking || latest.pending || latest.current === current) {
        return latest;
      }

      return { ...latest, current };
    });
  }

  return { tree, profile, picks, group, changeInfusion };
}
