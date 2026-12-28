import { compactWheel, type FamilyDrawing } from '@/shared/models/wheel';
import { artwork, isPremium, type TastingStyle } from '@/design-system/profile/styles/catalog';

export type CategoryDestination = 'none' | 'center' | 'list' | 'fan';

type Surface = {
  face?: FamilyDrawing;
  locked?: boolean;
  miniature?: boolean;
  projection?: boolean;
};

export function wheelPresentation(style: TastingStyle, width: number, surface: Surface = {}) {
  const face = isPremium(style) ? undefined : surface.face;
  const motif = face === 'flowing' ? 'minimalist' : (face ?? artwork[style]);
  const drawing = face ?? (motif === 'cloudy-mountains' || motif === 'citrus' ? motif : undefined);
  const compact =
    !surface.projection &&
    (drawing
      ? compactWheel(drawing, width) || (drawing === 'cloudy-mountains' && !!surface.miniature)
      : motif === 'shino' && width <= 620);
  let destination: CategoryDestination = 'none';

  if (width > 0 && !surface.locked && !surface.miniature && !surface.projection) {
    if (compact) destination = 'list';
    else if (drawing === 'flowing') destination = 'center';
    else if (motif === 'mountain') destination = 'fan';
  }

  return { motif, drawing, compact, destination };
}
