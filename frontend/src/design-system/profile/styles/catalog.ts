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
export type TastingStyle = (typeof included)[number] | PremiumStyle;
export type PublishedWheel = WheelOption & { readonly style: (typeof included)[number] };

export const artwork = {
  shino: 'shino',
  citrus: 'citrus',
  minimalist: 'minimalist',
  classic: 'classic',
  lotus: 'lotus',
  'cloudy-mountains': 'cloudy-mountains',
  brush: 'ink',
  ripple: 'ripple',
  folds: 'mountain',
} as const satisfies Record<TastingStyle, string>;

export function isPremium(style: string): style is PremiumStyle {
  return premium.some((key) => key === style);
}

export function isPublishedWheel(option: WheelOption): option is PublishedWheel {
  return resolveDrawing(option) !== undefined && included.some((key) => key === option.style);
}

export const previewDrawing = {
  minimalist: 'minimal',
  classic: 'room',
  lotus: 'lotus',
  shino: 'shino',
  citrus: 'citrus',
  'cloudy-mountains': 'cloudy-mountains',
} as const satisfies Record<PublishedWheel['style'], string>;

export function stockName(edition: Partial<WheelEdition>, t: TFunction) {
  if (edition.key === 'lotus' && edition.name === 'Lotus folio') return t('styleGallery.lotus');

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
  if (!edition || (edition.key === 'room' && edition.name === 'T room')) return 'Tea Room';

  if (edition.key === 'minimal' && edition.name === 'Minimalist') return 'Glazed Cup';

  if (isPremium(edition.style)) return premiumName(edition.style, t);

  return stockName(edition, t) ?? edition.name;
}
