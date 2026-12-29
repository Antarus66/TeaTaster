import type { Draft } from '@/features/tasting/models/draft';
import { withPicks } from '@/features/tasting/models/selections';
import { validateWheel } from '@/shared/models/wheel';
import type { Wheel, WheelOption } from '@/shared/types/wheel';

export function switchWheel(
  draft: Draft,
  wheel: Wheel,
  choice: WheelOption,
  menu: Readonly<{
    alternatives: WheelOption[];
    previews?: Wheel['previews'];
    premium_order?: Wheel['premium_order'];
  }>,
): Draft {
  if (draft.pending || draft.wheel.id === choice.id) return draft;

  const { edition } = wheel;
  const { alternatives, previews, premium_order: premiumOrder } = menu;

  if (
    !alternatives.includes(choice) ||
    wheel.id !== choice.id ||
    edition?.key !== choice.key ||
    edition.name !== choice.name ||
    edition.style !== choice.style ||
    edition.composition !== choice.composition ||
    edition.premium !== choice.premium ||
    edition.artwork_version !== choice.artwork_version
  ) {
    throw Error('Unexpected wheel edition');
  }

  const outer = new Set<string>();
  const leaves = validateWheel(wheel, true, outer);
  const picks = Object.fromEntries(Object.entries(draft.picks).filter(([id]) => leaves.has(id)));

  return {
    ...withPicks(draft, picks, outer),
    wheel: {
      ...wheel,
      alternatives,
      ...(previews ? { previews } : {}),
      ...(premiumOrder ? { premium_order: premiumOrder } : {}),
    },
  };
}
