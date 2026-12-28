import type { TFunction } from 'i18next';
import type { WheelEdition, WheelOption } from '@/shared/types/wheel';

export const included = ['minimalist', 'classic', 'lotus'] as const;
export const premium = ['brush', 'ripple', 'folds'] as const;
export type PremiumStyle = (typeof premium)[number];
export type TastingStyle = (typeof included)[number] | PremiumStyle;
export type FreeWheel = WheelOption & { readonly style: (typeof included)[number] };

export const artwork = {
  minimalist: 'minimalist',
  classic: 'classic',
  lotus: 'lotus',
  brush: 'ink',
  ripple: 'ink',
  folds: 'mountain',
} as const satisfies Record<TastingStyle, string>;

export function isPremium(style: string): style is PremiumStyle {
  return premium.some((key) => key === style);
}

export function isFreeWheel(option: WheelOption): option is FreeWheel {
  return option.artwork_version === 1 && included.some((key) => key === option.style);
}

export function wheelName(edition: WheelEdition | undefined, t: TFunction) {
  if (!edition) return 'T room';

  if (edition.key === 'lotus' && edition.name === 'Lotus folio') return t('styleGallery.lotus');

  if (isPremium(edition.style)) {
    return t('styleGallery.' + artwork[edition.style]) + ' · ' + t('styleGallery.' + edition.style);
  }

  return edition.name;
}
