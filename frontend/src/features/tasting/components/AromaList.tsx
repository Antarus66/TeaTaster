import React from 'react';
import { useTranslation } from 'react-i18next';

import { hasFamilyBrowser, type Aroma } from '@/shared/models/wheel';
import { visibleGroups, type GroupDisclosure } from '@/features/tasting/models/infusions/groups';

import { SelectionTray } from '@/features/tasting/components/SelectionTray/SelectionTray';
import { toggle } from '@/features/tasting/models/selections';
import { useDraft } from '@/features/tasting/hooks/useDraft';

export default function AromaList({
  selected,
  ...props
}: {
  selected: Aroma[];
  decoration?: React.ReactNode;
  onCurrent: (number: number) => void;
} & GroupDisclosure) {
  const { draft, edit } = useDraft();
  const { i18n } = useTranslation();

  if (!draft) return null;

  const removeAroma = (id: string, n?: number) =>
    void edit((d) => (d.pending || d.wheel.id !== draft.wheel.id ? d : toggle(d, id, n)));

  return (
    <SelectionTray
      {...props}
      flowing={hasFamilyBrowser(draft.wheel.edition, draft.wheel.revision)}
      rows={visibleGroups(draft, selected, i18n.language)}
      remove={removeAroma}
    />
  );
}
