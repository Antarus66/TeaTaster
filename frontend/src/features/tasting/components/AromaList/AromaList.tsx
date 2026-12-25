import React from 'react';
import { useTranslation } from 'react-i18next';

import type { Aroma } from '@/domain/wheel';
import { visibleGroups, type GroupDisclosure } from '@/domain/tasting';

import { SelectionTray } from '../SelectionTray/SelectionTray';
import { toggle } from '../../models/selections';
import { useDraft } from '../../hooks/Drafts';

export default function AromaList({
  selected,
  ...props
}: { selected: Aroma[]; decoration?: React.ReactNode } & GroupDisclosure) {
  const { draft, edit } = useDraft();
  const { i18n } = useTranslation();
  if (!draft) return null;

  return (
    <SelectionTray
      {...props}
      rows={visibleGroups(draft, selected, i18n.language)}
      remove={(id, n) => void edit((d) => (d.pending ? d : toggle(d, id, n)))}
    />
  );
}
