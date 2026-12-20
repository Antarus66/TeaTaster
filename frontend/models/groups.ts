import { Aroma } from './aroma/AromaTree';
import { Draft } from './drafts';

export function groups(draft: Draft, selected: Aroma[], lang: string) {
  const collator = new Intl.Collator(lang === 'ua' ? 'uk' : 'en');
  const numbers = draft.tracking
    ? [...new Set(Object.values(draft.picks).flat())].sort((a, b) => a - b)
    : [0];
  return numbers.map((number) => ({
    number,
    items: selected
      .filter((n) => !number || draft.picks[n.id].includes(number))
      .sort((a, b) => collator.compare(a.label(lang), b.label(lang)) || a.id.localeCompare(b.id)),
  }));
}
