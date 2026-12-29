import { wheelDesigns, designs, type DesignId } from '@/design-system/wheels';
import type { TFunction } from 'i18next';
import { resolveDrawing } from '@/shared/models/wheel';
import { previewKeys, type WheelEdition, type WheelOption } from '@/shared/types/wheel';

export const included = [
  'minimalist',
  'classic',
  'lotus',
  'shino',
  'cloudy-mountains',
  'citrus',
] as const;
export const premium = previewKeys;
export type PremiumStyle = (typeof premium)[number];
export type TastingStyle = DesignId;
export type PublishedWheel = WheelOption & { readonly style: DesignId };

export const artwork = {
  classic: wheelDesigns['classic'].artwork,
  lotus: wheelDesigns['lotus'].artwork,
  minimalist: wheelDesigns['minimalist'].artwork,
  shino: wheelDesigns['shino'].artwork,
  'cloudy-mountains': wheelDesigns['cloudy-mountains'].artwork,
  citrus: wheelDesigns['citrus'].artwork,
  brush: wheelDesigns['brush'].artwork,
  folds: wheelDesigns['folds'].artwork,
  ripple: wheelDesigns['ripple'].artwork,
} as const satisfies Record<TastingStyle, string>;

export function isPremium(style: string): style is PremiumStyle {
  return premium.some((key) => key === style);
}

export function isPublishedWheel(option: WheelOption): option is PublishedWheel {
  const design = resolveDrawing(option);
  return (
    design !== undefined &&
    (included.some((key) => key === option.style) ||
      (isPremium(option.style) && design === option.style))
  );
}

export const previewDrawing = {
  brush: wheelDesigns.brush.preview,
  folds: wheelDesigns.folds.preview,
  ripple: wheelDesigns.ripple.preview,
  classic: wheelDesigns['classic'].preview,
  lotus: wheelDesigns['lotus'].preview,
  minimalist: wheelDesigns['minimalist'].preview,
  shino: wheelDesigns['shino'].preview,
  'cloudy-mountains': wheelDesigns['cloudy-mountains'].preview,
  citrus: wheelDesigns['citrus'].preview,
} as const satisfies Record<PublishedWheel['style'], string>;

export function stockName(edition: Partial<WheelEdition>, t: TFunction) {
  if (edition.key === 'lotus' && edition.name === 'Lotus folio') return t('styleGallery.lotus');

  if (edition.key === 'citrus' && edition.name === wheelDesigns.citrus.name) {
    return t('styleGallery.citrus');
  }

  if (edition.key === 'shino' && edition.name === wheelDesigns.shino.name) {
    return t('styleGallery.shino');
  }

  if (resolveDrawing(edition) === 'cloudy-mountains' && edition.name === 'Cloudy Mountains') {
    return t('styleGallery.cloudyMountains');
  }

  return edition.name;
}

export function premiumName(style: PremiumStyle, t: TFunction) {
  const title = t('styleGallery.' + artwork[style]);
  return style === 'ripple' ? title : title + ' · ' + t('styleGallery.' + style);
}

export function wheelName(edition: WheelEdition | undefined, t: TFunction) {
  if (!edition) return 'Tea Room';

  if (edition.composition !== undefined) {
    const design = designs.find((item) => item.style === edition.style);

    if (!design || design.key !== edition.key || design.name !== edition.name) return edition.name;
  }

  if (edition.key === 'room' && edition.name === 'T room') return 'Tea Room';

  if (edition.key === 'minimal' && edition.name === 'Minimalist') return 'Glazed Cup';

  if (isPremium(edition.style)) {
    return premiumName(edition.style, t);
  }

  return stockName(edition, t) ?? edition.name;
}
