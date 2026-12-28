import { tokens } from '@/design-system/tokens';

// Fixed inks for the landscape and water. Aroma colors come from the pinned wheel.
export const { paper, ink } = tokens.color;
export const gold = '#a57b38';
export const jade = '#45796c';
export const blue = '#284c60';
export const vermilion = '#963e2b';
export const cream = '#fff8dc';
export const water = ['#31556d', '#84ada6', '#518095'] as const;

export function lakeWash(gradient: CanvasGradient, overlap = false) {
  gradient.addColorStop(0, water[0]);
  gradient.addColorStop(0.35, water[1]);
  gradient.addColorStop(0.7, overlap ? '#b9c9b2' : paper);
  gradient.addColorStop(1, water[2]);
  return gradient;
}

export function noise(i: number) {
  const value = Math.sin(i * 339.83 + 99.8) * 43758.5453;
  return value - Math.floor(value);
}
