import type { AromaTree } from '@/domain/wheel';
import type { Draft } from '@/domain/tasting';
import { groups } from '@/domain/tasting';
import { readings } from '@/domain/tasting';
import type { ProfileData } from './contracts';

// The route supplies its current number separately, even if it is still empty.
export function liveProfile(
  draft: Draft,
  tree: AromaTree,
  language: string,
  label: (key: string) => string,
): ProfileData {
  const selected = tree.leaves().filter((leaf) => Object.hasOwn(draft.picks, leaf.id));
  const rows = groups(draft, selected, language);
  return {
    tree,
    tracking: draft.tracking,
    groups: rows
      .filter((row) => row.items.length)
      .map(({ number, items, intensities }) => ({
        number: number || undefined,
        picks: items.map((item) => item.id),
        intensities,
        fields: readings(draft.brewing?.[number] ?? {}, label),
      })),
  };
}
