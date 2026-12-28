import type { api } from '@/shared/http';
import { useWheelLabels } from '@/features/tasting/hooks/useWheelLabels';
import { useWheelSwitch } from '@/features/tasting/hooks/wheels/useWheelSwitch';
import { languageFor } from '@/shared/i18n/format';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { liveProfile } from '@/features/tasting/models/infusions/liveProfile';
import type { Draft } from '@/features/tasting/models/draft';
import { AromaTree, missingLanguages } from '@/shared/models/wheel';

import { useDraft } from '@/features/tasting/hooks/useDraft';

export function useLiveProfile(
  draft: Draft | undefined,
  showSelections: () => void,
  request?: typeof api,
) {
  const {
    t,
    i18n: { language },
  } = useTranslation();
  const { edit } = useDraft();
  const recovery = useWheelLabels(draft, request);
  const { wheel } = recovery;
  const retry =
    recovery.unavailable && wheel && missingLanguages(wheel).includes(languageFor(language).key)
      ? recovery.retry
      : undefined;
  const { picker, message } = useWheelSwitch(request, wheel);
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

  return { retry, tree, profile, picks, group, changeInfusion, picker, message };
}
