import type { WheelEdition } from '@/shared/types/wheel';

export const citrusRevision = 5;
export type FamilyDrawing = 'flowing' | 'cloudy-mountains' | 'citrus';
type Drawing = FamilyDrawing | 'legacy';

// Options have no revision. Only a public review may identify a new drawing without its edition.
export function resolveDrawing(
  edition?: Partial<WheelEdition>,
  revision?: number,
): Drawing | undefined {
  if (!edition) {
    if (revision === citrusRevision) return 'citrus';

    if (revision === 4) return 'cloudy-mountains';

    if (revision === 3) return 'flowing';

    return revision === undefined || revision === 1 || revision === 2 ? 'legacy' : undefined;
  }

  const { key, style, artwork_version: version } = edition;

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
  return drawing === 'legacy' ? undefined : drawing;
}
