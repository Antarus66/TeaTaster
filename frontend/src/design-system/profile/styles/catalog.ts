export const included = ['classic', 'lotus'] as const;
export const premium = ['brush', 'ripple', 'folds'] as const;
export type PremiumStyle = (typeof premium)[number];
export type TastingStyle = (typeof included)[number] | PremiumStyle;

export const artwork = {
  classic: 'classic',
  lotus: 'lotus',
  brush: 'ink',
  ripple: 'ink',
  folds: 'mountain',
} as const satisfies Record<TastingStyle, string>;

export function isPremium(style: TastingStyle): style is PremiumStyle {
  return style === 'brush' || style === 'ripple' || style === 'folds';
}

export function permitted(style: TastingStyle, granted: boolean) {
  return style === 'classic' || style === 'lotus' || (granted === true && isPremium(style));
}
