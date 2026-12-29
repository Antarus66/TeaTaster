import type { Intensity } from '@/shared/types/tasting';
import { glazedCup } from '@stories/profile/glazedCup';

export const fineLineWheels = ['shino', 'lotus', 'brush', 'ripple', 'folds'] as const;

// Keep the original Moss gap at 4. Lemon skips 3 and 4. Coffee never repeats in a row.
export const traceGroups = glazedCup.groups.map((group) => {
  const { number, picks, intensities } = group;
  const extra: Record<string, Intensity> = {
    ...([1, 2, 5, 6].includes(number) && { lemon: number === 2 || number === 5 ? 4 : 2 }),
    ...([1, 3, 6].includes(number) && { coffee: 3 }),
  };

  return {
    ...group,
    picks: [...picks, ...Object.keys(extra)],
    intensities: { ...intensities, ...extra },
  };
});
