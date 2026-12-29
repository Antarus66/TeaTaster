import type { WheelEdition, WheelPreviewKey } from '@/shared/types/wheel';

export const citrusRevision = 5;
export type FamilyDrawing = 'flowing' | 'cloudy-mountains' | 'citrus';
type Drawing = FamilyDrawing | 'legacy' | 'lotus' | 'shino' | WheelPreviewKey;
type Contract = Readonly<{
  revision: number;
  drawing: Drawing;
  style: string;
  composition: 'TeaWheel' | 'TeaRoom';
  artwork_version: number;
  premium: boolean;
}>;

// These identifiers describe immutable wire contracts, including public reads with no private fields.
const contracts: readonly Contract[] = [
  {
    revision: 2,
    drawing: 'legacy',
    style: 'classic',
    composition: 'TeaRoom',
    artwork_version: 1,
    premium: false,
  },
  {
    revision: 3,
    drawing: 'flowing',
    style: 'minimalist',
    composition: 'TeaWheel',
    artwork_version: 2,
    premium: true,
  },
  {
    revision: 4,
    drawing: 'cloudy-mountains',
    style: 'cloudy-mountains',
    composition: 'TeaWheel',
    artwork_version: 1,
    premium: false,
  },
  {
    revision: citrusRevision,
    drawing: 'citrus',
    style: 'citrus',
    composition: 'TeaWheel',
    artwork_version: 1,
    premium: false,
  },
  {
    revision: 6,
    drawing: 'lotus',
    style: 'lotus',
    composition: 'TeaWheel',
    artwork_version: 2,
    premium: true,
  },
  {
    revision: 7,
    drawing: 'brush',
    style: 'brush',
    composition: 'TeaWheel',
    artwork_version: 1,
    premium: true,
  },
  {
    revision: 8,
    drawing: 'ripple',
    style: 'ripple',
    composition: 'TeaWheel',
    artwork_version: 1,
    premium: true,
  },
  {
    revision: 9,
    drawing: 'folds',
    style: 'folds',
    composition: 'TeaWheel',
    artwork_version: 1,
    premium: true,
  },
  {
    revision: 10,
    drawing: 'brush',
    style: 'brush',
    composition: 'TeaRoom',
    artwork_version: 1,
    premium: true,
  },
  {
    revision: 11,
    drawing: 'ripple',
    style: 'ripple',
    composition: 'TeaRoom',
    artwork_version: 1,
    premium: true,
  },
  {
    revision: 12,
    drawing: 'folds',
    style: 'folds',
    composition: 'TeaRoom',
    artwork_version: 1,
    premium: true,
  },
  {
    revision: 13,
    drawing: 'lotus',
    style: 'lotus',
    composition: 'TeaRoom',
    artwork_version: 1,
    premium: true,
  },
  {
    revision: 14,
    drawing: 'shino',
    style: 'shino',
    composition: 'TeaWheel',
    artwork_version: 1,
    premium: false,
  },
];
const initialIllustrations = new Map([
  ['ink-currents', 7],
  ['ripple-pools', 8],
  ['mountain-fan', 9],
]);

export function isGroupedRevision(revision: number) {
  return contracts.some((c) => c.revision === revision && c.composition === 'TeaWheel');
}

export function usesTeaWheel(edition: Partial<WheelEdition>) {
  if (edition.composition) return edition.composition === 'TeaWheel';

  const drawing = resolveDrawing(edition);
  return !!drawing && drawing !== 'legacy';
}

// Options have no revision. Modern descriptors must supply both discriminators.
// Legacy names and review-only drawings retain the original decoder.
export function resolveDrawing(
  edition?: Partial<WheelEdition>,
  revision?: number,
): Drawing | undefined {
  if (!edition) {
    if (revision === undefined || revision === 1) return 'legacy';

    return contracts.find((c) => c.revision === revision)?.drawing;
  }

  const { key, style, artwork_version: version } = edition;

  if ('composition' in edition || 'premium' in edition) {
    return contracts.find(
      (c) =>
        c.style === style &&
        c.artwork_version === version &&
        c.composition === edition.composition &&
        c.premium === edition.premium &&
        (revision === undefined || revision === c.revision),
    )?.drawing;
  }

  const illustrated = key && initialIllustrations.get(key);

  if (illustrated) {
    return contracts.find(
      (c) =>
        c.revision === illustrated &&
        c.style === style &&
        c.artwork_version === version &&
        (revision === undefined || revision === illustrated),
    )?.drawing;
  }

  if (key === 'lotus' && style === 'lotus' && version === 2) {
    return revision === undefined || revision === 6 ? 'lotus' : undefined;
  }

  if (key === 'citrus' || style === 'citrus') {
    return key === style && version === 1 && (revision === undefined || revision === citrusRevision)
      ? 'citrus'
      : undefined;
  }

  if (key === 'cloudy-mountains' || style === 'cloudy-mountains') {
    return key === style && version === 1 && (revision === undefined || revision === 4)
      ? 'cloudy-mountains'
      : undefined;
  }

  if (key === 'minimal' && style === 'minimalist' && version === 2) {
    return revision === undefined || revision === 3 ? 'flowing' : undefined;
  }

  return version === 1 && (revision === undefined || revision === 1 || revision === 2)
    ? 'legacy'
    : undefined;
}

export function familyDrawing(edition?: Partial<WheelEdition>, revision?: number) {
  const drawing = resolveDrawing(edition, revision);
  return drawing === 'flowing' || drawing === 'citrus' || drawing === 'cloudy-mountains'
    ? drawing
    : undefined;
}

export function isPaidWheel(edition: Partial<WheelEdition>) {
  return edition.premium ?? isPremiumEdition(edition.key);
}

export function isPremiumEdition(key?: string) {
  return (
    key === 'minimal' || key === 'lotus' || (key !== undefined && initialIllustrations.has(key))
  );
}
