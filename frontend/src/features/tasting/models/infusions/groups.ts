import { locale } from '@/shared/i18n/format';
import type { Aroma } from '@/shared/models/wheel';

import type { Draft } from '@/features/tasting/models/draft';

export function groups(draft: Draft, selected: Aroma[], lang: string) {
  const collator = new Intl.Collator(locale(lang));
  const numbers = draft.tracking
    ? [...new Set(Object.values(draft.picks).flat())].sort((a, b) => a - b)
    : [0];

  return numbers.map((number) => ({
    number,
    intensities: draft.intensities?.[number],
    items: selected
      .filter((n) => !number || draft.picks[n.id].includes(number))
      .sort((a, b) => collator.compare(a.label(lang), b.label(lang)) || a.id.localeCompare(b.id)),
  }));
}

export type GroupDisclosure = {
  expanded?: ReadonlySet<number>;
  onToggle?: (number: number) => void;
};

export function visibleGroups(draft: Draft, selected: Aroma[], lang: string) {
  const rows = groups(draft, selected, lang);

  if (draft.tracking && !rows.some((row) => row.number === draft.current)) {
    rows.push({ number: draft.current, items: [], intensities: undefined });
    rows.sort((a, b) => a.number - b.number);
  }

  return rows.map((row) => ({
    ...row,
    current: draft.tracking && row.number === draft.current,
    temporary: draft.tracking && !row.items.length,
  }));
}
